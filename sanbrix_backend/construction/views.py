# from rest_framework import viewsets
# from rest_framework.permissions import IsAuthenticated
# from django.db.models import Sum
# from .models import Project, BOQItem
# from .serializers import ProjectSerializer, BOQItemSerializer

# class ProjectViewSet(viewsets.ModelViewSet):
#     queryset = Project.objects.all().order_by("-created_at")
#     serializer_class = ProjectSerializer
#     permission_classes = [IsAuthenticated]

#     def perform_create(self, serializer):
#         serializer.save(created_by=self.request.user)

# class BOQItemViewSet(viewsets.ModelViewSet):
#     queryset = BOQItem.objects.all().order_by("-created_at")
#     serializer_class = BOQItemSerializer
#     permission_classes = [IsAuthenticated]
from rest_framework import viewsets, permissions
from rest_framework.exceptions import ValidationError
from .models import Project, BOQItem
from .serializers import ProjectSerializer, BOQItemSerializer

class ProjectViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.all()   # 🔥 ADD THIS
    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Project.objects.filter(
            created_by=self.request.user
        ).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class BOQItemViewSet(viewsets.ModelViewSet):
    queryset = BOQItem.objects.all()   # 🔥 ADD THIS
    serializer_class = BOQItemSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return BOQItem.objects.filter(
            project__created_by=self.request.user
        ).order_by("-created_at")