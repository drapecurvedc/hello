"""Generates SYNTHETIC mock data for KistiDhal. Seeded -> deterministic.
Event series are ILLUSTRATIVE reconstructions shaped around documented event dates.
They are NOT observed rainfall. Replace with CHIRPS/ERA5/NASA POWER via the backend."""
import json, random, csv, math, datetime as dt
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]; REPO = ROOT.parent
random.seed(11)
D = dt.date.fromisoformat
sig = lambda x: 1/(1+math.exp(-max(-30, min(30, x))))
cl = lambda v: round(max(0, min(100, v)), 1)
DB = {"Sylhet":"সিলেট","Sunamganj":"সুনামগঞ্জ","Mymensingh":"ময়মনসিংহ","Kurigram":"কুড়িগ্রাম"}
A = [("kanaighat","Kanaighat","কানাইঘাট","Sylhet",24.99,92.28,.8),("gowainghat","Gowainghat","গোয়াইনঘাট","Sylhet",25.10,92.02,.9),
("companiganj","Companiganj","কোম্পানীগঞ্জ","Sylhet",25.07,91.76,.9),("jaintapur","Jaintapur","জৈন্তাপুর","Sylhet",25.12,92.12,.8),
("zakiganj","Zakiganj","জকিগঞ্জ","Sylhet",24.87,92.35,.7),("sylhet-sadar","Sylhet Sadar","সিলেট সদর","Sylhet",24.90,91.87,.7),
("fenchuganj","Fenchuganj","ফেঞ্চুগঞ্জ","Sylhet",24.70,92.13,.6),("sulla","Sulla","সুল্লা","Sunamganj",24.66,91.40,.9),
("chhatak","Chhatak","ছাতক","Sunamganj",25.03,91.67,.8),("bishwambarpur","Bishwambarpur","বিশ্বম্ভরপুর","Sunamganj",25.00,91.35,.9),
("tahirpur","Tahirpur","তাহিরপুর","Sunamganj",25.17,91.00,.95),("dowarabazar","Dowarabazar","দোয়ারাবাজার","Sunamganj",25.05,91.55,.85),
("derai","Derai","দিরাই","Sunamganj",24.77,91.35,.9),("dharmapasha","Dharmapasha","ধর্মপাশা","Sunamganj",25.03,91.00,.9),
("sunamganj-sadar","Sunamganj Sadar","সুনামগঞ্জ সদর","Sunamganj",25.07,91.40,.85),("mymensingh-sadar","Mymensingh Sadar","ময়মনসিংহ সদর","Mymensingh",24.75,90.40,.4),
("muktagachha","Muktagachha","মুক্তাগাছা","Mymensingh",24.76,90.26,.4),("phulpur","Phulpur","ফুলপুর","Mymensingh",24.93,90.38,.5),
("kurigram-sadar","Kurigram Sadar","কুড়িগ্রাম সদর","Kurigram",25.81,89.65,.8),("ulipur","Ulipur","উলিপুর","Kurigram",25.68,89.62,.8),
("chilmari","Chilmari","চিলমারী","Kurigram",25.57,89.74,.9),("rowmari","Rowmari","রৌমারী","Kurigram",25.53,89.82,.9)]
areas = [dict(id=a[0],en=a[1],bn=a[2],district=a[3],districtBn=DB[a[3]],lat=a[4],lon=a[5],prone=a[6]) for a in A]
SYL=[a[0] for a in A[:7]]; SUN=[a[0] for a in A[7:15]]; KUR=[a[0] for a in A[18:]]
def wave(t,s,e,amp,sh):
    return (amp*sig((t-(s-8+sh))/2.2)*(1-sig((t-(e+2))/2.5)),
            (amp+8)*sig((t-(s-11+sh))/2.2)*(1-sig((t-(e+1))/2.5)),
            .8*amp*sig((t-(s-3+sh))/1.8)*(1-sig((t-(e+4))/2.5)))
def series(ds, waves, crop, pulse=None):
    out=[]
    for t,d in enumerate(ds):
        a=12+random.gauss(0,3.5); f=15+random.gauss(0,3.5); h=8+random.gauss(0,2)
        if waves:
            u=[wave(t,*w) for w in waves]
            a+=max(x[0] for x in u); f+=max(x[1] for x in u); h+=max(x[2] for x in u)
        if pulse:
            g=pulse[1]*math.exp(-((t-pulse[0])/3)**2); a+=g; f+=g*1.05; h+=g*.4
        out.append([cl(a),cl(f),cl(h),cl(crop(d)+random.gauss(0,1.5))])
    return out
def dr(a,b):
    d=D(a); r=[]
    while d<=D(b): r.append(d); d+=dt.timedelta(1)
    return r
def build(id,kind,en,bn,start,end,note,spec,crop,fs=None,fp=None,fe=None,pulses={}):
    ds=dr(start,end); idx=lambda s:(D(s)-ds[0]).days
    aff={}; ser={}
    for aid,(onset,peak,amp,sh,ex) in spec.items():
        aff[aid]=dict(onset=onset,peak=peak)
        ws=[(idx(onset),idx(ex["end"]),amp,sh)]
        if "wave2" in ex: ws.append((idx(ex["wave2"]),idx(ex["end2"]),amp,sh))
        ser[aid]=series(ds,ws,crop)
    for a in areas:
        if a["id"] not in ser: ser[a["id"]]=series(ds,[],crop,pulses.get(a["id"]))
    return dict(id=id,kind=kind,en=en,bn=bn,start=start,end=end,floodStart=fs,floodPeak=fp,floodEnd=fe,note=note,affected=aff,series=ser)
def r(a,b): return random.randint(a,b)
# ---- 2022 Sylhet-Sunamganj
spec={}
for k in SYL:
    amp=random.uniform(68,84); sh=random.choice([0,1,2,3,4])
    if k=="fenchuganj": amp=30
    if k=="zakiganj": sh=9
    spec[k]=("2022-05-17","2022-06-17",amp,sh,dict(end="2022-05-31",wave2="2022-06-15",end2="2022-06-30"))
for k in SUN:
    amp=random.uniform(68,84); sh=random.choice([0,1,2,3,4])
    if k=="derai": sh=9
    spec[k]=(f"2022-06-{random.choice([15,15,16,17])}","2022-06-18",amp,sh,dict(end="2022-06-30"))
E1=build("2022_sylhet_flood","historical","2022 Sylhet–Sunamganj Flood (May–Jun 2022)","২০২২ সিলেট–সুনামগঞ্জ বন্যা (মে–জুন ২০২২)","2022-05-01","2022-07-05",
 "ILLUSTRATIVE RECONSTRUCTION: component series are synthetic, shaped around approximate documented dates (onset ~17 May; major second wave mid-June). Verify dates against FFWC/BWDB/ReliefWeb and replace series with CHIRPS/ERA5 data before claiming validation.",
 spec,lambda d:85 if d<=D("2022-06-01") else 55,"2022-05-17","2022-06-17","2022-06-30",{"phulpur":(21,62)})
# ---- 2020 Kurigram
spec={}
for k in KUR:
    amp=random.uniform(70,80); sh=random.choice([0,1,2,3])
    if k=="rowmari": sh=8
    spec[k]=(f"2020-07-{random.choice([11,12,12,13])}","2020-07-28",amp,sh,dict(end="2020-08-10"))
E2=build("2020_kurigram_flood","historical","2020 Brahmaputra–Jamuna Flood, Kurigram (Jul 2020)","২০২০ ব্রহ্মপুত্র–যমুনা বন্যা, কুড়িগ্রাম (জুলাই ২০২০)","2020-07-01","2020-08-20",
 "ILLUSTRATIVE RECONSTRUCTION (synthetic series, approximate dates). Areas outside Kurigram are treated as 'not in documented set' for this window; that is not verified as flood-free.",
 spec,lambda d:60,"2020-07-12","2020-07-28","2020-08-10",{"mymensingh-sadar":(25,60),"sulla":(15,58)})
# ---- 2017 haor flash flood
spec={}
for k in SUN+["companiganj","gowainghat"]:
    amp=random.uniform(66,82); sh=random.choice([0,1,2,3,4])
    if k=="bishwambarpur": amp=32
    spec[k]=(f"2017-04-0{random.choice([2,3,3,4])}","2017-04-12",amp,sh,dict(end="2017-04-19"))
E3=build("2017_haor_flash_flood","historical","2017 Haor Flash Flood (Mar–Apr 2017)","২০১৭ হাওর আগাম বন্যা (মার্চ–এপ্রিল ২০১৭)","2017-03-20","2017-05-05",
 "ILLUSTRATIVE RECONSTRUCTION (synthetic series, approximate dates). Pre-monsoon flash flood during boro harvest; crop-calendar exposure is high.",
 spec,lambda d:90 if d<=D("2017-04-25") else 40,"2017-04-03","2017-04-12","2017-04-19",{"phulpur":(30,60)})
# ---- forecast scenario
spec={}
for k in SUN: spec[k]=("2026-06-28","2026-07-02",80,random.choice([0,1,2,3]),dict(end="2026-07-10"))
for k in SYL: spec[k]=("2026-06-30","2026-07-03",72,random.choice([0,1,2,3]),dict(end="2026-07-10"))
for k in KUR: spec[k]=("2026-07-08","2026-07-12",70,random.choice([0,1,2]),dict(end="2026-07-15"))
E4=build("forecast_2026_demo","forecast","Current forecast mode — SYNTHETIC demo scenario (Jun–Jul 2026)","বর্তমান পূর্বাভাস মোড — কৃত্রিম ডেমো দৃশ্যপট (জুন–জুলাই ২০২৬)","2026-06-01","2026-07-15",
 "SYNTHETIC scenario for demonstration only. In Live mode the backend supplies real forecast components.",
 spec,lambda d:60,pulses={"mymensingh-sadar":(20,30)})
E4["affected"]={}; E4["defaultDate"]="2026-06-24"
events=[E1,E2,E3,E4]
(ROOT/"src/data/areas.json").write_text(json.dumps(areas,ensure_ascii=False))
(ROOT/"src/data/events.json").write_text(json.dumps(events,ensure_ascii=False,separators=(",",":")))
(REPO/"sample-data/2022_sylhet_flood.json").write_text(json.dumps(E1,ensure_ascii=False,indent=1))
# ---- borrowers (SYNTHETIC)
CROPS={"Sylhet":["Boro rice"]*4+["Aus rice"]+["Aman rice"]*2+["Vegetables"]*2+["Jute"],"Sunamganj":["Boro rice"]*5+["Aus rice"]+["Aman rice"]*2+["Vegetables","Jute"],
"Mymensingh":["Aman rice"]*3+["Maize"]*2+["Vegetables"]*2+["Jute"],"Kurigram":["Aman rice"]*3+["Jute"]*2+["Maize"]*2+["Vegetables"]*2}
N={"Sylhet":80,"Sunamganj":110,"Mymensingh":50,"Kurigram":60}; rows=[]; n=0
for a in areas:
    cnt=round(N[a["district"]]/sum(1 for x in areas if x["district"]==a["district"])); abbr="".join(w[0] for w in a["en"].split()).upper()
    for _ in range(cnt):
        n+=1; loan=r(3,24)*5000; st=random.choices(["Current","Overdue_1_30","Overdue_30+"],[72,19,9])[0]
        rows.append(dict(borrower_id=f"SYN-{n:04d}",branch=f"{a['en']} Branch",upazila=a["en"],district=a["district"],crop=random.choice(CROPS[a["district"]]),
          loan_amount=loan,outstanding_balance=int(round(loan*random.uniform(.3,.9),-2)),installment_amount=int(round(loan*random.uniform(.02,.03),-1)),
          next_due_date=(D("2026-06-20")+dt.timedelta(r(0,21))).isoformat(),repayment_status=st,field_officer=f"FO-{abbr}-{random.choice([1,2])}"))
with open(ROOT/"src/data/seed_borrowers.csv","w",newline="") as f:
    w=csv.DictWriter(f,fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
txt=(ROOT/"src/data/seed_borrowers.csv").read_text()
(REPO/"sample-data/seed_borrowers.csv").write_text(txt); (ROOT/"public/seed_borrowers.csv").write_text(txt)
print(len(rows),"synthetic borrowers")
