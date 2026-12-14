import json
from pathlib import Path
from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import transaction
from academics.models import AcademicDepartment, Program
from downloads.models import DownloadItem
from organization.models import DepartmentDivision, DepartmentOffice, StaffMember


class Command(BaseCommand):
    help = (
        "Production-safe migration of courses from legacy KNEC-based programmes "
        "to TVET CDACC / CBET courses (including Community Health)."
    )

    def add_arguments(self, parser):
        parser.add_argument(
            "--dry-run",
            action="store_true",
            help="Simulate all database changes and roll back at the end without committing.",
        )
        parser.add_argument(
            "--keep-legacy",
            action="store_true",
            help="Keep existing courses not present in initial_data.json active instead of soft-deactivating them.",
        )

    def handle(self, *args, **options):
        dry_run = options["dry_run"]
        keep_legacy = options["keep_legacy"]
        data_file = Path(settings.BASE_DIR) / "initial_data.json"

        if not data_file.exists():
            self.stderr.write(self.style.ERROR(f"Data file not found at: {data_file}"))
            return

        with open(data_file, "r", encoding="utf-8") as f:
            data = json.load(f)

        mode_label = "[DRY-RUN] " if dry_run else ""
        self.stdout.write(
            self.style.NOTICE(
                f"{mode_label}Starting TVET CDACC / CBET course migration..."
            )
        )

        with transaction.atomic():
            # 1. Upsert Academic Departments
            dept_map = {}
            active_dept_slugs = set()
            dept_created = 0
            dept_updated = 0

            for idx, ccat in enumerate(data.get("courseCategories", [])):
                cid = ccat["id"]
                if cid == "all":
                    continue
                active_dept_slugs.add(cid)
                d_obj, created = AcademicDepartment.objects.update_or_create(
                    slug=cid,
                    defaults={
                        "name": ccat["label"],
                        "order": idx,
                        "is_active": True,
                    },
                )
                dept_map[cid] = d_obj
                if created:
                    dept_created += 1
                else:
                    dept_updated += 1

            # 2. Upsert CDACC / CBET Programs (including Community Health)
            active_program_slugs = set()
            prog_created = 0
            prog_updated = 0

            for idx, course in enumerate(data.get("allCatalogCourses", [])):
                dept_slug = course.get("department")
                dept_obj = dept_map.get(dept_slug)
                if not dept_obj:
                    dept_obj, _ = AcademicDepartment.objects.update_or_create(
                        slug=dept_slug or "general",
                        defaults={
                            "name": course.get("deptLabel", "General Studies"),
                            "order": 99,
                            "is_active": True,
                        },
                    )
                    dept_map[dept_slug] = dept_obj
                    active_dept_slugs.add(dept_obj.slug)

                slug = course["id"]
                active_program_slugs.add(slug)
                _, created = Program.objects.update_or_create(
                    slug=slug,
                    defaults={
                        "department": dept_obj,
                        "code": course.get("code", ""),
                        "title": course.get("title", ""),
                        "qualification_level": course.get("qualificationLevel", "Diploma"),
                        "knqf_level": course.get("cbetLevel") or course.get("knqfLevel", "CBET Level 6"),
                        "nita_grade": course.get("nitaGrade", ""),
                        "duration": course.get("duration", "3 Years"),
                        "exam_board": course.get("examBoard", "TVET CDACC"),
                        "exam_board_detail": course.get(
                            "examBoardDetail", "TVET CDACC (CBET Accredited)"
                        ),
                        "badge_type": course.get("badgeType", "info"),
                        "intakes": course.get("intakes", ["Jan", "May", "Sept"]),
                        "min_requirement": course.get("minRequirement", ""),
                        "practical_ratio": course.get(
                            "practicalRatio", "70% Practical / 30% Theory"
                        ),
                        "pathways": course.get("pathways", ""),
                        "overview": course.get("overview", ""),
                        "modules": course.get("modules", []),
                        "career_opportunities": course.get("careerOpportunities", []),
                        "order": idx,
                        "is_active": True,
                    },
                )
                if created:
                    prog_created += 1
                else:
                    prog_updated += 1

            # 3. Soft-deactivate legacy programs not in CDACC/CBET catalog
            deactivated_progs = 0
            deactivated_depts = 0
            if not keep_legacy:
                deactivated_progs = Program.objects.filter(is_active=True).exclude(
                    slug__in=active_program_slugs
                ).update(is_active=False)
                deactivated_depts = AcademicDepartment.objects.filter(
                    is_active=True
                ).exclude(slug__in=active_dept_slugs).update(is_active=False)

            # 4. Sync updated CBET copy in Downloads & Organization Offices
            for doc in data.get("downloadsData", []):
                DownloadItem.objects.filter(code=doc.get("code", "")).update(
                    description=doc.get("description", "")
                )

            for div in data.get("aboutCategories", []):
                DepartmentDivision.objects.filter(slug=div["id"]).update(
                    short_desc=div.get("shortDesc", "")
                )

            for item in data.get("aboutItems", []):
                DepartmentOffice.objects.filter(slug=item["id"]).update(
                    subtitle=item.get("subtitle", ""),
                    description=item.get("description", ""),
                    mandates=item.get("mandates", []),
                    highlights=item.get("highlights", []),
                )

            # 5. Ensure 6 key management offices & StaffMember placeholders exist (without overwriting existing names/photos)
            admin_div, _ = DepartmentDivision.objects.get_or_create(
                slug="administrators",
                defaults={
                    "name": "Administrators",
                    "short_desc": "Executive governance, institutional leadership and statutory boards",
                    "color": "#2E8B57",
                    "order": 1,
                },
            )
            leadership_seeds = [
                {
                    "slug": "office-of-principal",
                    "title": "Office of Principal",
                    "subtitle": "Chief Executive Leadership, Academic Vision, and Strategic Execution",
                    "full_name": "Office of the Principal (Name Placeholder)",
                    "role_title": "Principal & Chief Executive Officer",
                    "qualifications": "M.Ed / B.Tech — TVET Leadership",
                    "email": "principal@loima-tvc.ac.ke",
                    "bio": "Chief Executive Officer and Secretary to the Board of Governors, leading Loima TVC in delivering TVET CDACC CBET excellence across Turkana and the North Rift.",
                    "order": 10,
                },
                {
                    "slug": "deputy-principal-admin",
                    "title": "Office of Deputy Principal Administration",
                    "subtitle": "Institutional Operations, Human Resources, Infrastructure, and Security",
                    "full_name": "Deputy Principal — Administration (Name Placeholder)",
                    "role_title": "Deputy Principal (Administration)",
                    "qualifications": "MBA / B.Sc — Institutional Management",
                    "email": "dpa@loima-tvc.ac.ke",
                    "bio": "Oversees human resources, campus infrastructure, procurement, estates, and institutional security.",
                    "order": 11,
                },
                {
                    "slug": "deputy-principal-academics",
                    "title": "Office of Deputy Principal Academics",
                    "subtitle": "Curriculum Implementation, Assessment Integrity, and Faculty Development",
                    "full_name": "Deputy Principal — Academics (Name Placeholder)",
                    "role_title": "Deputy Principal (Academics)",
                    "qualifications": "M.Sc / B.Ed (Tech) — CBET Curriculum",
                    "email": "academics@loima-tvc.ac.ke",
                    "bio": "Steers CBET curriculum delivery, TVET CDACC assessments, academic quality assurance, and faculty development.",
                    "order": 12,
                },
                {
                    "slug": "registrar",
                    "title": "Office of the Registrar",
                    "subtitle": "Admissions, Trainee Records, KUCCPS Placement, and Certification",
                    "full_name": "Office of the Registrar (Name Placeholder)",
                    "role_title": "College Registrar",
                    "qualifications": "B.Ed / Diploma in Records & Academic Administration",
                    "email": "registrar@loima-tvc.ac.ke",
                    "bio": "Leads trainee admissions, KUCCPS placement, academic registry, and assessment certification.",
                    "order": 13,
                },
                {
                    "slug": "dean-of-students",
                    "title": "Office of the Dean of Students",
                    "subtitle": "Trainee Welfare, Accommodation, Counselling, Sports & Student Council",
                    "full_name": "Dean of Students (Name Placeholder)",
                    "role_title": "Dean of Students",
                    "qualifications": "B.A / M.A Guidance & Counselling",
                    "email": "dean@loima-tvc.ac.ke",
                    "bio": "Champions trainee welfare, mentorship, student governance, and co-curricular excellence.",
                    "order": 14,
                },
                {
                    "slug": "college-administrator",
                    "title": "Office of the College Administrator",
                    "subtitle": "Day-to-Day Administration, Procurement Support, Registry & Campus Operations",
                    "full_name": "College Administrator (Name Placeholder)",
                    "role_title": "College Administrator",
                    "qualifications": "B.Com / CPA / Public Administration",
                    "email": "admin@loima-tvc.ac.ke",
                    "bio": "Coordinates central campus administration, public liaison, and operational support services.",
                    "order": 15,
                },
            ]
            for l_item in leadership_seeds:
                office_obj, _ = DepartmentOffice.objects.get_or_create(
                    slug=l_item["slug"],
                    defaults={
                        "division": admin_div,
                        "title": l_item["title"],
                        "subtitle": l_item["subtitle"],
                        "contact_info": f"Email: {l_item['email']} | Helpline: +254 746 525 252",
                        "order": l_item["order"],
                        "is_active": True,
                    },
                )
                if not StaffMember.objects.filter(office=office_obj, is_head=True).exists():
                    StaffMember.objects.create(
                        office=office_obj,
                        full_name=l_item["full_name"],
                        role_title=l_item["role_title"],
                        qualifications=l_item["qualifications"],
                        email=l_item["email"],
                        phone="+254 746 525 252",
                        bio=l_item["bio"],
                        is_head=True,
                        order=0,
                    )

            if dry_run:
                transaction.set_rollback(True)

        self.stdout.write(
            self.style.SUCCESS(
                f"{mode_label}Migration summary:\n"
                f"  Departments -> created: {dept_created}, updated: {dept_updated}, deactivated: {deactivated_depts}\n"
                f"  Programs    -> created: {prog_created}, updated: {prog_updated}, deactivated: {deactivated_progs}\n"
                f"  Active CDACC/CBET catalog count: {len(active_program_slugs)}"
            )
        )
        if dry_run:
            self.stdout.write(
                self.style.WARNING("Dry-run complete: all database changes were rolled back.")
            )
