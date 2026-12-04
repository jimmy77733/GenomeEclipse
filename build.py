import json,re
D="""
#tech|Technology & IT|科技與資訊
@Software Development|軟體開發
Frontend Development|前端開發;Backend Development|後端開發;Mobile App Development|行動 App 開發;Game Programming|遊戲程式;Embedded Firmware|嵌入式韌體;Software Testing (QA)|軟體測試 QA;Code Review|程式碼審查;Technical Documentation|技術文件撰寫;Legacy Code Migration|舊系統程式遷移;Software Architecture|軟體架構設計
@Hardware & Semiconductors|硬體與半導體
IC Design|晶片設計;PCB Layout|PCB 佈線;Hardware Verification|硬體驗證;Thermal Design|散熱設計;Semiconductor Process Engineering|半導體製程工程;Wafer Fab Operation|晶圓廠操作;Failure Analysis|失效分析
@Cybersecurity|資訊安全
Penetration Testing|滲透測試;SOC Threat Detection|SOC 威脅偵測;Vulnerability Research|漏洞研究;Security Audit|資安稽核;Incident Response|事件應變;Cryptography|密碼學;Phishing Analysis|釣魚郵件分析
@Cloud & Infrastructure|雲端與基礎設施
Cloud Architecture|雲端架構;Network Administration|網路管理;DevOps / CI-CD|DevOps／CI-CD;Site Reliability Engineering|網站可靠性工程 SRE;Data Center Physical Ops|資料中心實體維運;Database Administration|資料庫管理
@Data & AI|資料與 AI
Data Analysis|資料分析;Data Engineering|資料工程;Machine Learning Engineering|機器學習工程;Data Labeling|資料標註;BI Reporting|BI 報表;Prompt Engineering|提示工程
@IT Support|IT 支援
Help Desk Support|技術客服;System Administration|系統管理;IT Procurement|IT 採購;Device Provisioning|設備部署
#mfg|Manufacturing|製造業
@Production|生產作業
Assembly Line Work|組裝線作業;CNC Machining|CNC 加工操作;Welding|焊接;Injection Molding Operation|射出成型操作;Painting & Coating|噴塗;Packaging|包裝;Textile Sewing|成衣車縫
@Quality|品質管理
Visual Inspection|視覺檢測;Metrology|量測;Statistical Process Control|統計製程管制;Supplier Quality Audit|供應商品質稽核
@Engineering|製造工程
Mold & Die Design|模具設計;Industrial Design|工業設計;Process Engineering|製程工程;Robot Programming|機器人程式設計;Product CAD Modeling|產品 CAD 建模
@Operations|生產營運
Production Scheduling|生產排程;Equipment Maintenance|設備維修;Predictive Maintenance|預測性維護;Inventory Control|物料管控;Factory Safety Supervision|工安監督
#build|Construction & Real Estate|營建與不動產
@Design & Engineering|設計與工程
Architectural Design|建築設計;Structural Calculation|結構計算;BIM Modeling|BIM 繪圖;MEP Design|機電設計;Cost Estimation|工程估價;Land Surveying|測量
@Site Work|工地施工
Bricklaying|砌磚;Drywall Installation|輕隔間;Painting|油漆;Plumbing|水電配管;Electrical Wiring|配線;Work at Height|高空作業;Demolition|拆除;Concrete Pouring|灌漿;3D-Printed Construction|3D 列印建築;Rebar Tying|綁鋼筋
@Site Management|工地管理
Site Supervision|工地監造;Construction Scheduling|施工排程;Safety Inspection|安全巡檢;Progress Monitoring (Drone)|空拍進度監測
@Real Estate|不動產
Property Showing|房仲帶看;Property Valuation|不動產估價;Property Management|物業管理;Listing Copywriting|物件文案;Lease Administration|租約管理
#logi|Transportation & Logistics|交通與物流
@Road Transport|道路運輸
Taxi / Ride-hailing Driving|計程車／叫車駕駛;Long-haul Trucking|長途貨運;Bus Driving|公車駕駛;Last-mile Delivery|最後一哩配送;Food Delivery Riding|外送騎手
@Air & Sea|航空與航運
Airline Piloting|航空機師;Air Traffic Control|飛航管制;Ship Navigation|船舶駕駛;Port Crane Operation|港口吊車操作;Drone Delivery|無人機配送;Aircraft Maintenance|航空器維修
@Warehousing|倉儲
Order Picking|倉儲揀貨;Palletizing|堆棧;Inventory Counting|盤點;Warehouse Management|倉儲管理;Forklift Operation|堆高機操作
@Planning|物流規劃
Route Optimization|路線規劃;Freight Brokerage|貨運代理;Customs Documentation|報關文件;Demand Forecasting|需求預測
@Vehicle Service|車輛維修
Auto Repair|汽車維修;EV Repair|電動車維修;Vehicle Inspection|車輛檢驗
#health|Healthcare|醫療與健康
@Diagnostics|診斷
Radiology Reading|影像判讀（放射科）;Pathology Reading|病理判讀;Dermatology Screening|皮膚病篩檢;Ophthalmology Screening|眼底篩檢;ECG Interpretation|心電圖判讀;Differential Diagnosis|鑑別診斷;Triage|檢傷分類
@Treatment|治療
General Surgery|外科手術;Robot-assisted Surgery|機器人輔助手術;Anesthesiology|麻醉;Dentistry|牙科;Physical Rehabilitation|復健治療;Radiotherapy Planning|放療計畫
@Nursing & Pharmacy|護理與藥事
Bedside Nursing|臨床護理;Medication Dispensing|藥師調劑;Patient Monitoring|病患監測;Phlebotomy|抽血
@Medical Admin|醫療行政
Clinical Documentation|病歷書寫;Medical Coding|醫療編碼;Appointment Scheduling|掛號排程;Insurance Claims (Medical)|健保申報
@Mental Health|心理健康
Psychotherapy|心理諮商;Mental Health Screening|心理篩檢;Crisis Hotline|危機專線
@Life Sciences|生醫研發
Drug Discovery|新藥研發;Clinical Trial Management|臨床試驗管理;Medical Literature Review|醫學文獻回顧
@Animal Health|動物醫療
Veterinary Medicine|獸醫診療;Veterinary Imaging|動物影像判讀
#fin|Finance & Insurance|金融與保險
@Accounting|會計
Bookkeeping|會計記帳;Accounts Payable/Receivable|應付應收;Financial Statement Preparation|財報編製;Auditing|審計;Tax Filing|稅務申報;Payroll|薪資作業
@Investment|投資
Equity Research|投資研究;Quantitative Trading|量化交易;Portfolio Management|投資組合管理;Financial Advising|理財顧問;Trade Execution|交易下單
@Banking|銀行
Bank Teller|銀行櫃員;Credit Underwriting|信貸審核;Loan Processing|放款作業;KYC / AML Checks|KYC／洗錢防制;Fraud Detection|詐欺偵測
@Insurance|保險
Claims Adjusting|保險理賠;Insurance Underwriting|核保;Actuarial Analysis|精算;Insurance Sales|保險業務
@Compliance & Risk|法遵與風控
Regulatory Compliance|法遵;Risk Modeling|風險模型;Internal Control Review|內控檢查
#law|Law & Public Administration|法律與公共行政
@Legal Practice|法律實務
Contract Review|合約審閱;Legal Research|法律研究;Litigation Drafting|訴訟書狀;Court Advocacy|律師出庭;E-discovery|電子證據開示;Notarization|公證;Legal Consultation|法律諮詢
@Intellectual Property|智慧財產
Patent Search|專利檢索;Patent Drafting|專利撰寫;Trademark Monitoring|商標監控
@Judiciary|司法
Judicial Decision|法官判決;Court Transcription|法庭記錄;Case Triage|案件分流
@Public Administration|公共行政
Administrative Paperwork|行政文書;Policy Research|政策研究;Permit Processing|許可審查;Public Service Counter|公務櫃台;Statistical Surveys|統計調查
@Public Safety & Border|治安與邊境
Police Patrol|警察巡邏;Customs Inspection|海關檢查;Traffic Enforcement|交通執法;Forensic Analysis|鑑識分析
#edu|Education|教育
@Teaching|教學
Subject Tutoring|學科家教;Language Teaching|語言教學;Classroom Teaching (K-12)|中小學課堂教學;University Lecturing|大學授課;Vocational Training|職訓講師;Coding Instruction|程式教學
@Assessment|評量
Homework Grading|作業批改;Exam Item Writing|命題;Essay Scoring|作文評分;Proctoring|監考
@Curriculum|課程
Curriculum Design|課程設計;Instructional Video Production|教學影片製作;Textbook Writing|教科書編寫
@Care & Special Ed|照顧與特教
Special Education|特殊教育;Early Childhood Education|幼教保育;School Counseling|學校輔導
@Admin|教務行政
Admissions Counseling|招生諮詢;Academic Advising|選課輔導;School Administration|教務行政
#creative|Creative & Media|創意與媒體
@Writing|文字
Copywriting|文案;News Writing|新聞寫作;Investigative Journalism|調查報導;Fiction Writing|小說創作;Screenwriting|劇本;Editing & Proofreading|編輯校對;Translation|翻譯;Interpretation|口譯;Subtitling|字幕
@Visual Arts|視覺藝術
Illustration|插畫;Graphic Design|平面設計;Photography|攝影;Photo Retouching|修圖;Concept Art|概念美術;Game Art|遊戲美術;Logo Design|Logo 設計
@Video & Animation|影音與動畫
Video Editing|影片剪輯;2D Animation|2D 動畫;3D Modeling|3D 建模;VFX Compositing|特效合成;Stock Footage Production|素材影片製作;Directing|導演;Acting|演員
@Audio & Music|聲音與音樂
Voice Acting|配音;Music Composition|作曲;Music Arrangement|編曲;Mixing & Mastering|混音與母帶;Podcast Production|Podcast 製作;Sound Effects Design|音效設計
@Product Design|產品設計
UI Design|UI 設計;UX Research|UX 研究;Web Design|網頁設計;Presentation Design|簡報設計
#biz|Business & Marketing|商業與行銷
@Marketing|行銷
Market Research|市場調查;Social Media Management|社群經營;Ad Buying|廣告投放;SEO|SEO;Email Marketing|電子郵件行銷;Brand Strategy|品牌策略;Influencer Marketing|網紅行銷
@Sales|業務
Business Development|業務開發;Lead Generation|名單開發;Negotiation|談判;Sales Proposal Writing|提案撰寫;Telemarketing|電話行銷
@Customer Service|客戶服務
Phone Support|電話客服;Live Chat Support|線上文字客服;Complaint Handling|客訴處理
@Management & Ops|管理與營運
Project Management|專案管理;Strategy Consulting|策略顧問;Executive Assistant|行政助理;Meeting Notes|會議記錄;Procurement|採購
@Human Resources|人力資源
Recruiting|人資招募;Resume Screening|履歷篩選;Employee Training|員工訓練;HR Administration|人事行政
#retail|Retail & Hospitality|零售與餐旅
@Retail|零售
Cashier|收銀;Shelf Stocking|理貨;In-store Sales|門市銷售;Store Inventory|門市盤點;Visual Merchandising|商品陳列
@Food & Beverage|餐飲
Order Taking|點餐;Line Cooking|內場烹飪;Fine Dining Chef|主廚料理;Bartending|調酒;Barista|咖啡師;Dishwashing|洗碗;Food Running|送餐
@Hospitality|旅宿
Hotel Front Desk|旅館櫃檯;Housekeeping|房務清潔;Concierge|禮賓服務;Tour Guiding|導遊;Travel Planning|行程規劃
@Personal Services|個人服務
Hairdressing|美髮;Nail Care|美甲;Massage|按摩;Fitness Coaching|健身教練;Laundry & Dry Cleaning|洗衣
#agri|Agriculture, Forestry & Fishing|農林漁牧
@Crops|作物
Seeding|播種;Harvesting|採收;Weeding|除草;Pest & Disease Detection|病蟲害偵測;Irrigation Management|灌溉管理;Crop Yield Forecasting|產量預測;Produce Grading|農產品分級
@Livestock|畜牧
Animal Husbandry|畜牧照護;Milking|擠乳;Livestock Health Monitoring|牲畜健康監測;Feed Formulation|飼料配方
@Fisheries|漁業
Fishing|漁撈;Aquaculture|水產養殖;Fish Processing|漁獲處理
@Forestry|林業
Logging|伐木;Forest Inventory|森林資源調查;Wildfire Detection|森林火災偵測
#energy|Energy & Environment|能源與環境
@Power|電力
Grid Dispatch|電網調度;Power Plant Operation|電廠維運;Solar Installation|太陽能安裝;Wind Turbine Maintenance|風機維修;Power Line Inspection|輸電線巡檢;Energy Trading|能源交易
@Oil, Gas & Mining|石油、天然氣與礦業
Seismic Interpretation|震測解釋;Drilling Operation|鑽井作業;Mining Equipment Operation|礦場機具操作;Pipeline Inspection|管線檢測
@Environment|環境
Environmental Monitoring|環境監測;Recycling Sorting|回收分類;Wastewater Treatment|污水處理;Weather Forecasting|天氣預報;ESG Reporting|ESG 報告
#sci|Scientific Research|科學研究
@Life Sciences Research|生命科學
Protein Structure Prediction|蛋白質結構預測;Genomic Analysis|基因體分析;Wet-lab Experiments|濕實驗操作;Lab Automation|實驗室自動化
@Physical Sciences|物理科學
Materials Discovery|材料發現;Chemical Synthesis Planning|化學合成規劃;Astronomical Data Analysis|天文資料分析;Physics Simulation|物理模擬
@Mathematics|數學
Theorem Proving|數學證明;Competition Math Problem Solving|競賽數學解題;Statistical Modeling|統計建模
@Research Process|研究流程
Literature Review|文獻回顧;Paper Writing|論文撰寫;Peer Review|同儕審查;Grant Writing|研究計畫撰寫;Hypothesis Generation|假說生成
#care|Care & Social Services|照護與社會服務
@Elderly Care|長照
Residential Elderly Care|機構長照;Home Care|居家照顧;Dementia Care|失智照護;Fall Detection|跌倒偵測
@Social Work|社會工作
Case Management|個案管理;Social Benefits Assessment|社福資格審查;Child Protection|兒少保護
@Companionship|陪伴
Childcare / Nanny|育兒保母;Companionship Conversation|陪伴聊天;Disability Assistance|身心障礙協助;Pet Sitting|寵物照顧
@Religious & Community|宗教與社區
Community Organizing|社區營造;Funeral Services|殯葬服務;Volunteer Coordination|志工協調
#security|Security & Emergency Services|安全與緊急應變
@Private Security|保全
Security Patrol|保全巡邏;CCTV Monitoring|監視器監控;Access Control|門禁管理;Cash-in-Transit|運鈔
@Emergency Response|緊急應變
Firefighting|消防救災;Search & Rescue|搜救;Emergency Dispatch|緊急派遣;Bomb Disposal|排爆;Paramedic Care|緊急救護
@Defense Technology|國防技術
Intelligence Analysis|情報分析;Imagery Analysis|影像判讀（衛星）;Reconnaissance Drones|偵察無人機操作;Logistics Planning (Defense)|國防後勤規劃
#sport|Sports, Arts & Entertainment|運動、藝術與娛樂
@Sports|運動
Professional Athletics|職業運動員;Refereeing|裁判;Sports Coaching|運動教練;Sports Analytics|運動數據分析;Sports Commentary|賽事評論
@Performing Arts|表演藝術
Live Music Performance|現場演奏;Dance|舞蹈;Stage Acting|劇場演出;Stand-up Comedy|單口喜劇
@Gaming & Streaming|遊戲與直播
Game Design|遊戲企劃;Level Design|關卡設計;Game QA Testing|遊戲測試;Live Streaming|直播主;Esports Competing|電競選手
@Fine Arts & Crafts|藝術與工藝
Painting (Fine Art)|繪畫創作;Sculpture|雕塑;Handicrafts|手工藝;Art Curation|策展
#telecom|Telecom & Utilities|電信與公用事業
@Telecom|電信
Network Planning|網路規劃;Tower Climbing & Installation|基地台架設;Fiber Splicing|光纖熔接;Network Operations Center|網管中心監控
@Water & Utilities|水務與公用
Water Network Leak Detection|漏水偵測;Meter Reading|抄表;Utility Billing|帳務計費;Field Service Repair|外勤搶修
"""
def slug(s): return re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
inds=[];cur=None;mid=None
for line in D.strip().splitlines():
  if line.startswith('#'):
    i,en,zh=line[1:].split('|');cur={"id":i,"name":{"en":en,"zh-TW":zh},"children":[]};inds.append(cur)
  elif line.startswith('@'):
    en,zh=line[1:].split('|');mid={"id":f"{cur['id']}.{slug(en)}","name":{"en":en,"zh-TW":zh},"children":[]};cur["children"].append(mid)
  else:
    for it in line.split(';'):
      en,zh=it.split('|');mid["children"].append({"id":f"{mid['id']}.{slug(en)}","name":{"en":en,"zh-TW":zh},"level":None,"evidence":[]})
ids=[l["id"] for i in inds for m in i["children"] for l in m["children"]]
assert len(ids)==len(set(ids))
out={"version":"0.1.0","generated":"2026-10-10","note":"All levels null (unrated). No evidence has been assessed yet.","levels":{"0":{"en":"Human","zh-TW":"人類"},"1":{"en":"Assisted","zh-TW":"輔助"},"2":{"en":"Collaborative","zh-TW":"協作"},"3":{"en":"Replaceable","zh-TW":"可取代"},"4":{"en":"Replaced","zh-TW":"已取代"}},"industries":inds}
json.dump(out,open('taxonomy.json','w'),ensure_ascii=False,indent=1)
print(len(inds),sum(len(i["children"]) for i in inds),len(ids))
