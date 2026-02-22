# from rest_framework import serializers
# from .models import Project, BOQItem


# class BOQItemSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = BOQItem
#         fields = "__all__"
#         read_only_fields = ["amount"]


# class ProjectSerializer(serializers.ModelSerializer):
#     boq_items = BOQItemSerializer(many=True, read_only=True)

#     class Meta:
#         model = Project
#         fields = "__all__"
from rest_framework import serializers
from .models import Project, BOQItem


class BOQItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = BOQItem
        fields = "__all__"
        read_only_fields = ["amount"]


class ProjectSerializer(serializers.ModelSerializer):
    boq_items = BOQItemSerializer(many=True, read_only=True)

    class Meta:
        model = Project
        fields = "__all__"
        read_only_fields = ["created_by"]