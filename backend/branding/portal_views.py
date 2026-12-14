import json
from django.contrib.auth import authenticate, get_user_model
from django.core.signing import TimestampSigner, BadSignature, SignatureExpired
from django.utils.text import slugify
from rest_framework import status, permissions, authentication
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from rest_framework.views import APIView

from branding.models import SiteBranding
from branding.serializers import SiteBrandingSerializer
from academics.models import AcademicDepartment, Program
from academics.serializers import AcademicDepartmentSerializer, ProgramSerializer
from downloads.models import DownloadCategory, DownloadItem
from downloads.serializers import DownloadCategorySerializer, DownloadItemSerializer
from organization.models import DepartmentOffice, StaffMember
from organization.serializers import StaffMemberSerializer

User = get_user_model()
SIGNER_SALT = "tvet-staff-portal-auth"
TOKEN_MAX_AGE = 60 * 60 * 24  # 24 hours


def _parse_json_list(val, default=None):
    if val is None:
        return default if default is not None else []
    if isinstance(val, list):
        return val
    if isinstance(val, str):
        stripped = val.strip()
        if not stripped:
            return []
        try:
            parsed = json.loads(stripped)
            if isinstance(parsed, list):
                return parsed
        except ValueError:
            pass
        return [line.strip() for line in stripped.splitlines() if line.strip()]
    return default if default is not None else []


def _parse_bool(val, default=True):
    if isinstance(val, bool):
        return val
    if val is None:
        return default
    return str(val).lower() in ("true", "1", "yes", "on")


class PortalTokenAuthentication(authentication.BaseAuthentication):
    """Stateless signed Bearer token auth for Staff Portal API endpoints."""

    def authenticate(self, request):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return None
        token = auth_header.split(" ", 1)[1].strip()
        if not token:
            return None
        signer = TimestampSigner(salt=SIGNER_SALT)
        try:
            user_id = signer.unsign(token, max_age=TOKEN_MAX_AGE)
            user = User.objects.get(pk=user_id, is_active=True, is_staff=True)
            return (user, token)
        except (BadSignature, SignatureExpired, User.DoesNotExist):
            return None


class PortalLoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username = (request.data.get("username") or "").strip()
        password = request.data.get("password") or ""
        user = authenticate(request, username=username, password=password)
        if not user or not user.is_active or not user.is_staff:
            return Response(
                {"detail": "Invalid staff credentials or insufficient permissions."},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        signer = TimestampSigner(salt=SIGNER_SALT)
        token = signer.sign(str(user.pk))
        return Response(
            {
                "token": token,
                "user": {
                    "id": user.pk,
                    "username": user.username,
                    "full_name": user.get_full_name() or user.username,
                    "is_superuser": user.is_superuser,
                },
            }
        )


class PortalBrandingView(APIView):
    authentication_classes = [PortalTokenAuthentication, authentication.SessionAuthentication]
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        obj = SiteBranding.get_settings()
        return Response(SiteBrandingSerializer(obj, context={"request": request}).data)

    def patch(self, request):
        obj = SiteBranding.get_settings()
        allowed_fields = [
            "admissions_notice",
            "helpline_phone",
            "whatsapp_number",
            "email_info",
            "email_principal",
        ]
        for field in allowed_fields:
            if field in request.data:
                setattr(obj, field, request.data[field])
        obj.save()
        return Response(SiteBrandingSerializer(obj, context={"request": request}).data)


class PortalStaffListView(APIView):
    authentication_classes = [PortalTokenAuthentication, authentication.SessionAuthentication]
    permission_classes = [permissions.IsAdminUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        staff = StaffMember.objects.select_related("office").order_by("office__order", "order", "full_name")
        offices = DepartmentOffice.objects.filter(is_active=True).order_by("order", "title")
        staff_data = []
        for s in staff:
            item = StaffMemberSerializer(s, context={"request": request}).data
            item["office_id"] = s.office_id
            item["office_slug"] = s.office.slug
            item["office_title"] = s.office.title
            staff_data.append(item)
        office_data = [{"id": o.id, "slug": o.slug, "title": o.title} for o in offices]
        return Response({"staff": staff_data, "offices": office_data})

    def post(self, request):
        office_id = request.data.get("office_id")
        try:
            office = DepartmentOffice.objects.get(pk=office_id)
        except DepartmentOffice.DoesNotExist:
            return Response({"detail": "Office not found."}, status=status.HTTP_404_NOT_FOUND)

        member = StaffMember.objects.create(
            office=office,
            full_name=request.data.get("full_name", "Staff Member"),
            role_title=request.data.get("role_title", ""),
            qualifications=request.data.get("qualifications", ""),
            email=request.data.get("email", ""),
            phone=request.data.get("phone", ""),
            bio=request.data.get("bio", ""),
            is_head=_parse_bool(request.data.get("is_head"), default=True),
        )
        if "photo" in request.FILES:
            member.photo = request.FILES["photo"]
            member.save()
        data = StaffMemberSerializer(member, context={"request": request}).data
        data["office_id"] = member.office_id
        data["office_slug"] = member.office.slug
        data["office_title"] = member.office.title
        return Response(data, status=status.HTTP_201_CREATED)


class PortalStaffDetailView(APIView):
    authentication_classes = [PortalTokenAuthentication, authentication.SessionAuthentication]
    permission_classes = [permissions.IsAdminUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def patch(self, request, pk):
        try:
            member = StaffMember.objects.select_related("office").get(pk=pk)
        except StaffMember.DoesNotExist:
            return Response({"detail": "Staff member not found."}, status=status.HTTP_404_NOT_FOUND)

        for field in ["full_name", "role_title", "qualifications", "email", "phone", "bio"]:
            if field in request.data:
                setattr(member, field, request.data[field])
        if "office_id" in request.data:
            try:
                member.office = DepartmentOffice.objects.get(pk=request.data["office_id"])
            except DepartmentOffice.DoesNotExist:
                pass
        if "photo" in request.FILES:
            member.photo = request.FILES["photo"]
        member.save()
        data = StaffMemberSerializer(member, context={"request": request}).data
        data["office_id"] = member.office_id
        data["office_slug"] = member.office.slug
        data["office_title"] = member.office.title
        return Response(data)

    def delete(self, request, pk):
        deleted, _ = StaffMember.objects.filter(pk=pk).delete()
        if not deleted:
            return Response({"detail": "Staff member not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response(status=status.HTTP_204_NO_CONTENT)


class PortalDepartmentListView(APIView):
    authentication_classes = [PortalTokenAuthentication, authentication.SessionAuthentication]
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        depts = AcademicDepartment.objects.all().order_by("order", "name")
        return Response(AcademicDepartmentSerializer(depts, many=True).data)

    def post(self, request):
        name = (request.data.get("name") or "").strip()
        if not name:
            return Response({"detail": "Department name is required."}, status=status.HTTP_400_BAD_REQUEST)
        slug = (request.data.get("slug") or slugify(name)).strip()
        dept = AcademicDepartment.objects.create(
            name=name,
            slug=slug,
            short_label=(request.data.get("short_label") or name.upper()).strip(),
            description=request.data.get("description", ""),
            order=int(request.data.get("order") or 0),
            is_active=_parse_bool(request.data.get("is_active"), default=True),
        )
        return Response(AcademicDepartmentSerializer(dept).data, status=status.HTTP_201_CREATED)


class PortalDepartmentDetailView(APIView):
    authentication_classes = [PortalTokenAuthentication, authentication.SessionAuthentication]
    permission_classes = [permissions.IsAdminUser]

    def patch(self, request, pk):
        try:
            dept = AcademicDepartment.objects.get(pk=pk)
        except AcademicDepartment.DoesNotExist:
            return Response({"detail": "Department not found."}, status=status.HTTP_404_NOT_FOUND)

        for field in ["name", "short_label", "description"]:
            if field in request.data:
                setattr(dept, field, request.data[field])
        if "order" in request.data:
            dept.order = int(request.data["order"] or 0)
        if "is_active" in request.data:
            dept.is_active = _parse_bool(request.data["is_active"], default=dept.is_active)
        dept.save()
        return Response(AcademicDepartmentSerializer(dept).data)


class PortalProgramListView(APIView):
    authentication_classes = [PortalTokenAuthentication, authentication.SessionAuthentication]
    permission_classes = [permissions.IsAdminUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        programs = Program.objects.select_related("department").order_by("order", "title")
        departments = AcademicDepartment.objects.all().order_by("order", "name")
        return Response({
            "programs": ProgramSerializer(programs, many=True, context={"request": request}).data,
            "departments": AcademicDepartmentSerializer(departments, many=True).data,
        })

    def post(self, request):
        title = (request.data.get("title") or "").strip()
        code = (request.data.get("code") or "").strip()
        dept_id = request.data.get("department")
        if not title or not code or not dept_id:
            return Response(
                {"detail": "title, code, and department are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            dept = AcademicDepartment.objects.get(pk=dept_id)
        except AcademicDepartment.DoesNotExist:
            return Response({"detail": "Department not found."}, status=status.HTTP_404_NOT_FOUND)

        base_slug = slugify(request.data.get("slug") or f"{code}-{title}")[:140]
        slug = base_slug
        counter = 1
        while Program.objects.filter(slug=slug).exists():
            slug = f"{base_slug[:130]}-{counter}"
            counter += 1

        prog = Program.objects.create(
            department=dept,
            slug=slug,
            code=code,
            title=title,
            qualification_level=request.data.get("qualification_level", "Diploma"),
            knqf_level=request.data.get("knqf_level", "CBET Level 6"),
            nita_grade=request.data.get("nita_grade", ""),
            duration=request.data.get("duration", "3 Years"),
            exam_board=request.data.get("exam_board", "TVET CDACC"),
            exam_board_detail=request.data.get("exam_board_detail", "TVET CDACC (CBET Accredited)"),
            intakes=_parse_json_list(request.data.get("intakes"), ["Jan", "May", "Sept"]),
            min_requirement=request.data.get("min_requirement", ""),
            practical_ratio=request.data.get("practical_ratio", "70% Practical / 30% Theory"),
            pathways=request.data.get("pathways", ""),
            overview=request.data.get("overview", ""),
            modules=_parse_json_list(request.data.get("modules"), []),
            career_opportunities=_parse_json_list(request.data.get("career_opportunities"), []),
            is_featured=_parse_bool(request.data.get("is_featured"), default=False),
            is_active=_parse_bool(request.data.get("is_active"), default=True),
        )
        if "brochure" in request.FILES:
            prog.brochure = request.FILES["brochure"]
            prog.save()
        return Response(ProgramSerializer(prog, context={"request": request}).data, status=status.HTTP_201_CREATED)


class PortalProgramDetailView(APIView):
    authentication_classes = [PortalTokenAuthentication, authentication.SessionAuthentication]
    permission_classes = [permissions.IsAdminUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def patch(self, request, pk):
        try:
            program = Program.objects.get(pk=pk)
        except Program.DoesNotExist:
            return Response({"detail": "Program not found."}, status=status.HTTP_404_NOT_FOUND)

        if "department" in request.data:
            try:
                program.department = AcademicDepartment.objects.get(pk=request.data["department"])
            except AcademicDepartment.DoesNotExist:
                pass

        text_fields = [
            "title",
            "code",
            "qualification_level",
            "knqf_level",
            "nita_grade",
            "duration",
            "exam_board",
            "exam_board_detail",
            "min_requirement",
            "practical_ratio",
            "pathways",
            "overview",
        ]
        for field in text_fields:
            if field in request.data:
                setattr(program, field, request.data[field])

        if "intakes" in request.data:
            program.intakes = _parse_json_list(request.data["intakes"], ["Jan", "May", "Sept"])
        if "modules" in request.data:
            program.modules = _parse_json_list(request.data["modules"], [])
        if "career_opportunities" in request.data:
            program.career_opportunities = _parse_json_list(request.data["career_opportunities"], [])
        if "is_active" in request.data:
            program.is_active = _parse_bool(request.data["is_active"], default=program.is_active)
        if "is_featured" in request.data:
            program.is_featured = _parse_bool(request.data["is_featured"], default=program.is_featured)
        if "brochure" in request.FILES:
            program.brochure = request.FILES["brochure"]

        program.save()
        return Response(ProgramSerializer(program, context={"request": request}).data)


class PortalDownloadListView(APIView):
    authentication_classes = [PortalTokenAuthentication, authentication.SessionAuthentication]
    permission_classes = [permissions.IsAdminUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        docs = DownloadItem.objects.select_related("category").order_by("order", "-id")
        cats = DownloadCategory.objects.all().order_by("order", "name")
        return Response({
            "documents": DownloadItemSerializer(docs, many=True, context={"request": request}).data,
            "categories": DownloadCategorySerializer(cats, many=True).data,
        })

    def post(self, request):
        title = (request.data.get("title") or "").strip()
        cat_id = request.data.get("category")
        if not title or not cat_id:
            return Response({"detail": "title and category are required."}, status=status.HTTP_400_BAD_REQUEST)
        try:
            cat = DownloadCategory.objects.get(pk=cat_id)
        except DownloadCategory.DoesNotExist:
            return Response({"detail": "Download category not found."}, status=status.HTTP_404_NOT_FOUND)

        doc = DownloadItem.objects.create(
            category=cat,
            title=title,
            code=request.data.get("code", ""),
            description=request.data.get("description", ""),
            external_url=request.data.get("external_url", ""),
            format=request.data.get("format", "PDF"),
            published_date=request.data.get("published_date", ""),
            is_featured=_parse_bool(request.data.get("is_featured"), default=False),
            is_active=_parse_bool(request.data.get("is_active"), default=True),
        )
        if "file" in request.FILES:
            doc.file = request.FILES["file"]
            doc.save()
        return Response(DownloadItemSerializer(doc, context={"request": request}).data, status=status.HTTP_201_CREATED)


class PortalDownloadDetailView(APIView):
    authentication_classes = [PortalTokenAuthentication, authentication.SessionAuthentication]
    permission_classes = [permissions.IsAdminUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def patch(self, request, pk):
        try:
            doc = DownloadItem.objects.get(pk=pk)
        except DownloadItem.DoesNotExist:
            return Response({"detail": "Document not found."}, status=status.HTTP_404_NOT_FOUND)

        if "category" in request.data:
            try:
                doc.category = DownloadCategory.objects.get(pk=request.data["category"])
            except DownloadCategory.DoesNotExist:
                pass
        for field in ["title", "code", "description", "external_url", "format", "published_date"]:
            if field in request.data:
                setattr(doc, field, request.data[field])
        if "is_active" in request.data:
            doc.is_active = _parse_bool(request.data["is_active"], default=doc.is_active)
        if "is_featured" in request.data:
            doc.is_featured = _parse_bool(request.data["is_featured"], default=doc.is_featured)
        if "file" in request.FILES:
            doc.file = request.FILES["file"]
        doc.save()
        return Response(DownloadItemSerializer(doc, context={"request": request}).data)

    def delete(self, request, pk):
        deleted, _ = DownloadItem.objects.filter(pk=pk).delete()
        if not deleted:
            return Response({"detail": "Document not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response(status=status.HTTP_204_NO_CONTENT)
