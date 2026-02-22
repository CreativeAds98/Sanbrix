from rest_framework.routers import DefaultRouter
from .views import ProjectViewSet, BOQItemViewSet

router = DefaultRouter()

router.register(r'projects', ProjectViewSet, basename='projects')
router.register(r'boq-items', BOQItemViewSet, basename='boq-items')

urlpatterns = router.urls