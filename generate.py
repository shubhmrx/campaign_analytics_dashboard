import datetime as dt, random, json, collections, xlsxwriter
r=random.Random(42)
brands=['Bayleaf Foods','Coral Mobility','Wattle Home','Ember Travel','Cove Telecom','Summit Gear']
states=['New South Wales','Victoria','Queensland','Western Australia','South Australia','Tasmania']
channels=['CTV','Video','Display','Audio']
w=xlsxwriter.Workbook('Australia.xlsx',{'constant_memory':True})
s=w.add_worksheet('Campaigns')
s.freeze_panes(1,1)
s.write_row(0,0,['Date','Advertiser','Campaign','Channel','State','Placement','Impressions','Clicks','True views','Completed views','Completed listens'],w.add_format({'bold':True,'bg_color':'#183947','font_color':'white'}))
s.set_row(0,25)
s.set_column(0,10,20)
s.set_column(2,2,32)
s.set_column(4,4,24)
date=w.add_format({'num_format':'yyyy-mm-dd'})
totals=collections.defaultdict(lambda:[0]*5)
for i in range(500000):
 d=dt.date(2026,1,1)+dt.timedelta(days=i*59//500000)
 b=r.choice(brands)
 c=b.split()[0]+r.choice([' Summer Launch',' Everyday Essentials'])
 j=r.choices(range(4),[19,29,38,14])[0]
 a=r.choices(states,[32,26,21,11,8,2])[0]
 n=int(r.randint(50,1100)*(1.2 if d.weekday()>4 else 1)*(1+d.day/120))
 clicks=int(n*r.uniform(0,[0,.009,.006,.003][j]))
 views=int(n*r.uniform(.65,.98)) if j<2 else 0
 metrics=[n,clicks,views,int(views*r.uniform(.65,.99)),int(n*r.uniform(.7,.98)) if j==3 else 0]
 key=(str(d),b,c,channels[j],a)
 t=totals[key]
 for k,x in enumerate(metrics): t[k]+=x
 s.write_datetime(i+1,0,d,date)
 s.write_row(i+1,1,[*key[1:],i+1,*metrics])
s.autofilter(0,0,500000,10)
w.close()
json.dump([list(k)+v for k,v in totals.items()],open('public/report.json','w'),separators=(',',':'))
