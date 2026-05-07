"""
EXTRACTOR – Network Health Check Runner
FastAPI Backend  |  Run: uvicorn main:app --reload --port 8000
"""

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import openpyxl
from openpyxl.styles import PatternFill, Font, Alignment, Border, Side
from openpyxl.utils import get_column_letter
import os, uuid, datetime

app = FastAPI(title="EXTRACTOR API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

TASKS = [
    {"id":"GEO1-HC-2204","name":"Full Site Health Check — GEO_1 Routers",      "pct":100,"by":"admin","started":"2026-04-22 13:00:16","finished":"2026-04-22 13:40:42","type":"CLI","subtasks":120,"sr":98},
    {"id":"BGP-SWEEP-21","name":"BGP Peer State Sweep — All WAN Edges",         "pct":100,"by":"admin","started":"2026-04-21 12:55:19","finished":"2026-04-21 12:35:32","type":"CLI","subtasks":87, "sr":100},
    {"id":"INT-ERR-007", "name":"Interface Error Counter Audit — Core Layer",   "pct":100,"by":"admin","started":"2026-04-21 12:33:48","finished":"2026-04-21 12:54:23","type":"CLI","subtasks":120,"sr":100},
    {"id":"POE-POST-SSC","name":"PoE POST Validation — Access Switch Fleet",    "pct":75, "by":"admin","started":"2026-04-21 09:56:03","finished":"2026-04-21 09:56:17","type":"CLI","subtasks":120,"sr":72},
    {"id":"MEM-AUDIT-22","name":"CPU & Memory Audit — Distribution Layer",      "pct":51, "by":"admin","started":"2026-04-21 09:54:58","finished":"2026-04-21 09:55:54","type":"CLI","subtasks":120,"sr":51},
    {"id":"SDWAN-BFD-03","name":"SD-WAN BFD Session Check — WAN Edge Devices", "pct":33, "by":"admin","started":"2026-04-21 09:02:26","finished":"2026-04-21 09:04:50","type":"CLI","subtasks":120,"sr":31},
]

INVENTORY = [
    {"ip":"10.20.128.100","hostname":"rtr-wan-01.corp.net",    "dc":"Cisco IOS",   "region":"GEO_1","model":"C1101-4PLTEP","tags":["WAN","Router"]},
    {"ip":"10.20.128.102","hostname":"rtr-wan-02.corp.net",    "dc":"Cisco IOS",   "region":"GEO_1","model":"C1101-4PLTEP","tags":["WAN","Router"]},
    {"ip":"10.20.128.106","hostname":"sw-core-01.corp.net",    "dc":"Cisco IOS XE","region":"GEO_1","model":"C9300-48P",   "tags":["Core","Switch"]},
    {"ip":"10.20.128.110","hostname":"sw-dist-01.corp.net",    "dc":"Cisco IOS",   "region":"GEO_2","model":"C9500-24Y4C","tags":["Dist","Switch"]},
    {"ip":"10.20.128.114","hostname":"sw-dist-02.corp.net",    "dc":"Cisco IOS",   "region":"GEO_2","model":"C9500-24Y4C","tags":["Dist","Switch"]},
    {"ip":"10.20.128.118","hostname":"sw-acc-01.corp.net",     "dc":"Cisco IOS XE","region":"GEO_2","model":"C9200-48P",  "tags":["Access","Switch"]},
    {"ip":"10.20.128.122","hostname":"sw-acc-02.corp.net",     "dc":"Cisco IOS XE","region":"GEO_2","model":"C9200-48P",  "tags":["Access","Switch"]},
    {"ip":"10.20.128.126","hostname":"wlc-main-01.corp.net",   "dc":"Cisco IOS XE","region":"GEO_3","model":"C9800-L",   "tags":["Wireless"]},
    {"ip":"10.30.10.1",   "hostname":"rtr-asr-border.corp.net","dc":"Cisco IOS XR","region":"GEO_3","model":"ASR1001-X", "tags":["Border","Router"]},
    {"ip":"10.30.20.50",  "hostname":"sw-mdf-01.corp.net",     "dc":"Cisco IOS XE","region":"GEO_2","model":"C3850-48P", "tags":["MDF","Switch"]},
]

class TaskCreate(BaseModel):
    name: str
    device_count: Optional[int] = 0

@app.get("/api/tasks")
def get_tasks():
    return TASKS

@app.post("/api/tasks")
def create_task(body: TaskCreate):
    entry = {"id":f"HC-{uuid.uuid4().hex[:6].upper()}","name":body.name,"pct":0,"by":"admin",
             "started":datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
             "finished":"—","type":"CLI","subtasks":body.device_count,"sr":0}
    TASKS.insert(0, entry)
    return entry

def _tb():
    s = Side(style="thin", color="D1D5DB")
    return Border(left=s,right=s,top=s,bottom=s)

def _fill(h): return PatternFill("solid", fgColor=h)

@app.get("/api/export/excel")
def export_excel(task_id: str = "GEO1-HC-2204"):
    task = next((t for t in TASKS if t["id"]==task_id), TASKS[0])
    wb   = openpyxl.Workbook()
    ws   = wb.active
    ws.title = "Health Check"

    HDR_FILL  = _fill("0F1B2D"); TITLE_FILL = _fill("00BCB4"); ALT_FILL = _fill("F8FAFC")
    OK_FILL   = _fill("F0FDF4"); ERR_FILL   = _fill("FEF2F2"); META_FILL= _fill("E6FAFA")
    HDR_FONT  = Font(bold=True,color="FFFFFF",name="Calibri",size=10)
    BODY_FONT = Font(name="Calibri",size=9); MONO_FONT = Font(name="Courier New",size=9)
    border    = _tb()

    # Title
    ws.merge_cells("A1:T1")
    c=ws["A1"]; c.value="EXTRACTOR — Network Health Check Report"
    c.font=Font(bold=True,color="000000",name="Calibri",size=14); c.fill=TITLE_FILL
    c.alignment=Alignment(horizontal="center",vertical="center"); ws.row_dimensions[1].height=30

    # Meta
    ws.merge_cells("A2:T2")
    c=ws["A2"]
    c.value=(f"Task: {task['id']}  |  {task['name']}  |  Started: {task['started']}  |  "
             f"Finished: {task['finished']}  |  Success Rate: {task['sr']}%  |  "
             f"Generated: {datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    c.font=Font(name="Calibri",size=9,color="1A6060"); c.fill=META_FILL
    c.alignment=Alignment(horizontal="center",vertical="center"); ws.row_dimensions[2].height=16

    # Headers
    HEADERS=["Queue","#","Host Name","Device IP","Health Check Summary","Model","CPU (%)","Memory (%)",
             "IOS Version","System Uptime","Config Change?","AP Status","POST Status",
             "Duplicate IP","Uplink/Trunk","Interface Errors","BGP / SD-WAN","Crash Files","Stack Health","Status"]
    for ci,h in enumerate(HEADERS,1):
        c=ws.cell(row=4,column=ci,value=h)
        c.font=HDR_FONT; c.fill=HDR_FILL; c.border=border
        c.alignment=Alignment(horizontal="center",vertical="center",wrap_text=True)
    ws.row_dimensions[4].height=32

    IOS_VER={"Cisco IOS":"15.7(3)M8","Cisco IOS XE":"17.09.04a","Cisco IOS XR":"7.7.2"}
    for ri,dev in enumerate(INVENTORY,5):
        idx=ri-5; ok=(idx%5!=3)
        is_sw="Switch" in dev["tags"]; is_rtr="Router" in dev["tags"] or "Border" in dev["tags"]; is_wlc="Wireless" in dev["tags"]
        row_data=[
            dev["region"], idx+1, dev["hostname"], dev["ip"],
            "No issues detected" if ok else "WARNING!! SSH Auth failed",
            dev["model"], f"{10+(idx*7)%45}", f"{28+(idx*11)%48}",
            IOS_VER.get(dev["dc"],"unknown"),
            f"{(idx+1)*3} days, {(idx*5)%24} hr",
            "No change" if ok else "DIFF DETECTED",
            f"{12+(idx*3)%30} APs joined" if is_wlc else "N/A",
            "POST PASSED" if is_sw and ok else ("POST FAILED" if is_sw else "N/A"),
            "None detected",
            f"Po1 — {4+(idx%4)*2} ports UP" if is_sw else ("GigE0/0/0 UP" if is_rtr else "N/A"),
            "No errors" if ok else f"Gi0/{idx%4}: {50+idx*10} CRC errors",
            "Established" if is_rtr and ok else ("N/A" if not is_rtr else "IDLE"),
            "No crash files" if ok else f"crashinfo:core_{idx}.gz",
            "No stack issues" if is_sw else "N/A",
            "SUCCESS" if ok else "FAILED",
        ]
        fill=OK_FILL if ok and idx%2==0 else (ALT_FILL if ok else ERR_FILL)
        for ci,val in enumerate(row_data,1):
            c=ws.cell(row=ri,column=ci,value=val)
            c.font=MONO_FONT if ci in(3,4) else BODY_FONT; c.fill=fill; c.border=border
            c.alignment=Alignment(vertical="center",wrap_text=True)
            if ci==20: c.font=Font(name="Calibri",size=9,bold=True,color="15803D" if val=="SUCCESS" else "DC2626")
        ws.row_dimensions[ri].height=18

    WIDTHS=[8,4,30,16,38,14,7,9,14,22,18,16,18,16,22,22,20,20,16,10]
    for i,w in enumerate(WIDTHS,1): ws.column_dimensions[get_column_letter(i)].width=w
    ws.freeze_panes="A5"; ws.auto_filter.ref=f"A4:{get_column_letter(len(HEADERS))}4"

    # Summary sheet
    ws2=wb.create_sheet("Summary")
    ws2.merge_cells("A1:B1"); c=ws2["A1"]; c.value="EXTRACTOR — Task Summary"
    c.font=Font(bold=True,size=13,name="Calibri"); c.fill=TITLE_FILL
    c.alignment=Alignment(horizontal="center"); ws2.row_dimensions[1].height=24
    for ri,(k,v) in enumerate([("Task ID",task["id"]),("Task Name",task["name"]),
        ("Created By","admin"),("Time Started",task["started"]),("Time Finished",task["finished"]),
        ("Total Devices",task["subtasks"]),("Success Rate",f"{task['sr']}%"),
        ("Callback","Health Checker"),("Generated",datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"))],3):
        c1=ws2.cell(row=ri,column=1,value=k); c2=ws2.cell(row=ri,column=2,value=v)
        c1.font=Font(bold=True,name="Calibri",size=10); c2.font=Font(name="Calibri",size=10)
        c1.border=c2.border=_tb()
        if ri%2==0: c1.fill=c2.fill=ALT_FILL
    ws2.column_dimensions["A"].width=22; ws2.column_dimensions["B"].width=45

    out=f"/tmp/EXTRACTOR_{task_id}_{datetime.date.today()}.xlsx"
    wb.save(out)
    return FileResponse(out,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        filename=os.path.basename(out))

@app.get("/")
def root(): return {"status":"EXTRACTOR API running","docs":"/docs"}

if __name__=="__main__":
    import uvicorn
    uvicorn.run("main:app",host="0.0.0.0",port=8000,reload=True)
