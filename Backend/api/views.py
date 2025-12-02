from pathlib import Path
import token
import pandas as pd
from django.http import JsonResponse, HttpResponse
from rest_framework.decorators import api_view

BASE_DIR = Path(__file__).resolve().parent.parent 
EXCEL_PATH = BASE_DIR / "data.xlsx"

def load_data():
    df = pd.read_excel(EXCEL_PATH)
# normalize columns
    df.columns = [c.strip().lower() for c in df.columns]
    return df

def filter_by_area(df, area_name: str):
    if "final location" not in df.columns:
        return df.iloc[0:0]
    mask = df["final location"].astype(str).str.lower().str.contains(area_name.lower())
    return df[mask]

def build_summary(area_df, area_name: str) -> str:
    if area_df.empty:
        return f"No records found for {area_name}."
    years = sorted(area_df["year"].unique().tolist()) if "year" in area_df.columns else [] # type: ignore
    avg_price = area_df["price"].mean() if "price" in area_df.columns else None # type: ignore
    parts = [f"Found {len(area_df)} data points for {area_name}."] # pyright: ignore[reportUndefinedVariable]
    if years:
        parts.append(f"Data covers years from {years} to {years[-1]}.")
    if avg_price is not None:
        parts.append(f"Average price is around {avg_price:,.0f}.") 
    return " ".join(parts)

@api_view(["POST"])
def query_view(request):
    text = request.data.get("query", "") or ""
    # very simple parsing: look for last word as area
    tokens = text.strip().split()
    if not tokens:
        return JsonResponse(
            {"error": "Please enter a query like 'Analyze Wakad'."},
            status=400,
        )
    area_name = tokens[-1]

    df = load_data()
    area_df = filter_by_area(df, area_name)

    # summary
    summary = build_summary(area_df, area_name)

    # chart data: year, price, demand if columns exist
    chart_cols = []
    if "year" in area_df.columns:
        chart_cols.append("year")
    # example mapping: adjust these to your real column names
    if "flat - weighted average rate" in area_df.columns:
        chart_cols.append("flat - weighted average rate")
    if "total_sales - igr" in area_df.columns:
        chart_cols.append("total_sales - igr")

    chart_data = (
        area_df[chart_cols].sort_values(by="year").to_dict(orient="records")
        if chart_cols
        else []
    )

    # table data: send all columns
    table_data = area_df.to_dict(orient="records")

    return JsonResponse(
        {
            "area": area_name,
            "summary": summary,
            "chartData": chart_data,
            "tableData": table_data,
        }
    )

@api_view(["GET"])
def download_view(request):
    area_name = request.GET.get("area", "")
    df = load_data()
    area_df = filter_by_area(df, area_name) if area_name else df

    csv_data = area_df.to_csv(index=False)
    response = HttpResponse(csv_data, content_type="text/csv")
    filename = f"realestate_{area_name or 'all'}.csv"
    response["Content-Disposition"] = f'attachment; filename="{filename}"'
    return response
