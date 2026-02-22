from django.contrib import admin
from django.urls import path,include
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
from accounts.views import MyTokenObtainPairView 
from accounts.views import UserTaskListView
from accounts.views import (
    task_list,
    update_task,
    add_custom_task,
    overdue_tasks,
    export_audit_report,
)

urlpatterns = [
    path("admin/", admin.site.urls),

    # JWT Auth
    path("api/login/", MyTokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    # path("api/tasks/", UserTaskListView.as_view(), name="user_tasks"),
    path("api/tasks/", task_list),

    path("api/tasks/update/", update_task),
    path("api/tasks/add/", add_custom_task),
    path("api/tasks/overdue/", overdue_tasks),
    path("api/tasks/export/", export_audit_report),
    path("api/", include("construction.urls")),
]