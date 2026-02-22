from rest_framework.permissions import BasePermission
from .models import User

from rest_framework.permissions import BasePermission

class IsAccountsUser(BasePermission):
    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False

        return user.role in [
            "ACCOUNTS_HEAD",
            "ACCOUNTS_L1",
            "ACCOUNTS_L2",
        ]


class IsAccountsStaff(BasePermission):
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        if request.user.role == "ACCOUNTS_HEAD":
            return True

        return request.user.role in [
            "ACCOUNTS_L1",
            "ACCOUNTS_L2",
        ]