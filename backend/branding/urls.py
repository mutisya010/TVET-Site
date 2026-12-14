from django.urls import path
from .views import SiteBrandingView
from .portal_views import (
    PortalLoginView,
    PortalBrandingView,
    PortalStaffListView,
    PortalStaffDetailView,
    PortalDepartmentListView,
    PortalDepartmentDetailView,
    PortalProgramListView,
    PortalProgramDetailView,
    PortalDownloadListView,
    PortalDownloadDetailView,
)

urlpatterns = [
    path('branding/', SiteBrandingView.as_view(), name='site-branding'),
    path('portal/login/', PortalLoginView.as_view(), name='portal-login'),
    path('portal/branding/', PortalBrandingView.as_view(), name='portal-branding'),
    path('portal/staff/', PortalStaffListView.as_view(), name='portal-staff-list'),
    path('portal/staff/<int:pk>/', PortalStaffDetailView.as_view(), name='portal-staff-detail'),
    path('portal/departments/', PortalDepartmentListView.as_view(), name='portal-department-list'),
    path('portal/departments/<int:pk>/', PortalDepartmentDetailView.as_view(), name='portal-department-detail'),
    path('portal/programs/', PortalProgramListView.as_view(), name='portal-program-list'),
    path('portal/programs/<int:pk>/', PortalProgramDetailView.as_view(), name='portal-program-detail'),
    path('portal/downloads/', PortalDownloadListView.as_view(), name='portal-download-list'),
    path('portal/downloads/<int:pk>/', PortalDownloadDetailView.as_view(), name='portal-download-detail'),
]

