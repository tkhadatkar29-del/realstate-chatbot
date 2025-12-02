from django.urls import path
from .views import query_view, download_view

urlpatterns = [
path("query/", query_view, name="query"),
path("download/", download_view, name="download"),
]