# from django.db import models
# from django.conf import settings

# class Project(models.Model):
#     name = models.CharField(max_length=255)
#     budget = models.DecimalField(max_digits=15, decimal_places=2)
#     created_by = models.ForeignKey(
#         settings.AUTH_USER_MODEL,
#         on_delete=models.SET_NULL,
#         null=True
#     )
#     created_at = models.DateTimeField(auto_now_add=True)

#     def __str__(self):
#         return self.name


# class BOQItem(models.Model):

#     SECTION_CHOICES = [
#         ("earthwork", "Earth Work"),
#         ("refilling", "Refilling Work"),
#         ("antitermite", "Anti-Termite Treatment"),
#         ("msand", "M Sand Filling"),
#         ("pcc", "Plain Cement Concrete"),
#         ("rcc", "Reinforcement Concrete"),
#         ("pt", "PT Concrete"),
#         ("formwork", "Form Work"),
#         ("steel", "Steel"),
#         ("waterproofing", "Waterproofing Work"),
#         ("masonry", "Masonry Work"),
#         ("plastering", "Plastering Work"),
#         ("misc", "Miscellaneous"),
#     ]

#     project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="boq_items")
#     section = models.CharField(max_length=50, choices=SECTION_CHOICES)
#     description = models.TextField()
#     unit = models.CharField(max_length=50, blank=True)
#     quantity = models.DecimalField(max_digits=10, decimal_places=2)
#     rate = models.DecimalField(max_digits=10, decimal_places=2)
#     amount = models.DecimalField(max_digits=15,decimal_places=2,blank=True,null=True)
#     remarks = models.TextField(blank=True)
#     date = models.DateField(null=True, blank=True)
#     created_at = models.DateTimeField(auto_now_add=True)

#     def save(self, *args, **kwargs):
#         self.amount = self.quantity * self.rate
#         super().save(*args, **kwargs)
from django.db import models
from django.conf import settings


class Project(models.Model):
    name = models.CharField(max_length=255)
    budget = models.DecimalField(max_digits=15, decimal_places=2)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="projects"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class BOQItem(models.Model):

    SECTION_CHOICES = [
        ("earthwork", "Earth Work"),
        ("refilling", "Refilling Work"),
        ("antitermite", "Anti-Termite Treatment"),
        ("msand", "M Sand Filling"),
        ("pcc", "Plain Cement Concrete"),
        ("rcc", "Reinforcement Concrete"),
        ("pt", "PT Concrete"),
        ("formwork", "Form Work"),
        ("steel", "Steel"),
        ("waterproofing", "Waterproofing Work"),
        ("masonry", "Masonry Work"),
        ("plastering", "Plastering Work"),
        ("misc", "Miscellaneous"),
    ]

    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name="boq_items"
    )

    section = models.CharField(max_length=50, choices=SECTION_CHOICES)
    description = models.CharField(max_length=500)
    unit = models.CharField(max_length=50, blank=True, null=True)
    quantity = models.DecimalField(max_digits=12, decimal_places=2)
    rate = models.DecimalField(max_digits=12, decimal_places=2)
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    remarks = models.TextField(blank=True, null=True)
    date = models.DateField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        self.amount = self.quantity * self.rate
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.project.name} - {self.description}"