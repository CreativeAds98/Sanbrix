from django.contrib import admin
from .models import User, TaskMaster, UserTask


# ================= USER ADMIN =================

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ('email', 'role', 'is_active', 'is_staff')
    list_filter = ('role', 'is_active', 'is_staff')
    search_fields = ('email',)


# ================= TASK MASTER ADMIN =================

@admin.register(TaskMaster)
class TaskMasterAdmin(admin.ModelAdmin):
    list_display = ('name', 'section', 'frequency', 'is_active')
    list_filter = ('section', 'frequency', 'is_active')
    search_fields = ('name',)


# ================= USER TASK ADMIN =================

@admin.register(UserTask)
class UserTaskAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'task',
        'assigned_to',
        'due_date',
        'status',
        'completed_at',
    )

    list_filter = (
        'status',
        'due_date',
    )

    search_fields = (
        'assigned_to__email',
        'task__name',
    )
