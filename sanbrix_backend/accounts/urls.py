from django.urls import path
from .views import (
    MyTokenObtainPairView,
    task_list,
    update_task,
    overdue_tasks,
    export_audit_report,
    add_custom_task,
)

urlpatterns = [
    # ================= AUTH =================
    path("api/login/", MyTokenObtainPairView.as_view(), name="auth-login"),

    # ================= TASKS =================
    path("api/tasks/", task_list, name="task-list"),
    path("api/tasks/update/", update_task, name="task-update"),
    path("api/tasks/overdue/", overdue_tasks, name="task-overdue"),
    path("api/tasks/custom/", add_custom_task, name="task-custom"),

    # ================= REPORTS =================
    path("api/reports/audit/", export_audit_report, name="audit-report"),
]
