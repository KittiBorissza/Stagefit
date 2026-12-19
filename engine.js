'use strict';
const RUBRIC=[{"key": "fit", "name": "Event fit", "why": "Assess fit to official criteria, theme and track. Historical programme relation and current lineup risk are separate.", "anchors": ["Explicit mismatch with the stated event or track.", "Plausible topic overlap, but event-specific case is weak.", "Proposal addresses a verified criterion and audience need.", "Direct mapping to official criteria, with specific relevant depth and audience value. This does not imply selection."], "needs": ["criteria", "eventUrl"]}, {"key": "audience", "name": "Audience value", "why": "Who benefits, what they learn or can do, and how the session delivers it.", "anchors": ["No meaningful audience or learning value articulated.", "Broad promise or audience, but vague learning outcome.", "Identifiable audience/problem and specific learning outcome.", "Concrete transferable learning or action, clear scope and realistic delivery."], "needs": []}, {"key": "evidence", "name": "Firsthand credibility", "why": "Individual or team contribution, specific case, artifact or method; unsupported claims are not verified facts.", "anchors": ["No firsthand role, case or evidence is presented.", "Experience is claimed or an example is named, but contribution or detail is unclear.", "Personal/team role plus a concrete case, method or artifact is described.", "Role, concrete case and results, comparison or lessons/limitations are supported in the text."], "needs": []}, {"key": "angle", "name": "Differentiating angle", "why": "Specific insight, failure, lesson, tradeoff or approach. Novelty to the event cannot be confirmed without programme context.", "anchors": ["Generic theme or promotional claim without a substantive angle.", "Recognizable topic but little differentiation.", "Specific angle, problem or tradeoff distinguished from a common approach.", "Concrete contrasting approach or original insight with meaningful supporting detail."], "needs": []}, {"key": "format", "name": "Format & feasibility", "why": "Official format, time, language, audience level, prerequisites and scope.", "anchors": ["Clear conflict with a verified requirement or impossible scope.", "Format is named but scope or execution is unclear.", "Feasible outline aligned with verified format and key constraints.", "Clear realistic structure, timing, prerequisites and limits checked against official requirements."], "needs": ["requirements"]}];
const ruleKeys=['ruleSource','ruleFormats','minMinutes','maxMinutes','titleLimit','abstractLimit','ruleRequired'];
const proposalKeys=['title','format','duration','aud','abstract','evidence','novelty','takeaways','outline','bio'];
const positiveInteger=x=>/^\d+$/.test(String(x??'').trim())&&Number(x)>0&&Number.isSafeInteger(Number(x))?Number(x):null;
const charCount=x=>Array.from(String(x??'')).length;
const validRuleURL=x=>{try{return ['https:','http:'].includes(new URL(x).protocol)}catch{return false}};
function preflight(d){
 const result=[],source=String(d.ruleSource||'').trim(),verified=validRuleURL(source),put=(field,status,message)=>result.push({field,status,message,source:verified?source:null});
 if(!verified){put('Rules','unknown','Enter the official constraint source before checking any rule.');return result}
 const fmt=String(d.ruleFormats||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
 put('Format',!fmt.length||!d.format||d.format==='Other'?'unknown':fmt.includes(d.format.toLowerCase())?'pass':'conflict',!fmt.length?'Allowed formats not entered.':!d.format||d.format==='Other'?'Choose an exact offered format.':'Draft: '+d.format+'; allowed: '+fmt.join(', ')+'.');
 const min=positiveInteger(d.minMinutes),max=positiveInteger(d.maxMinutes);
 const durationText=String(d.duration||'').trim().match(/^(\d+)(?:\s*min(?:utes?)?)?$/i);
 const minutes=durationText?positiveInteger(durationText[1]):null;
 const badRange=Boolean(d.minMinutes&&!min||d.maxMinutes&&!max||min&&max&&min>max);
 if(badRange)put('Duration','unknown','Correct the sourced minimum/maximum.');
 else if(!min&&!max)put('Duration','unknown','No duration requirement entered.');
 else if(!minutes)put('Duration','unknown','Enter planned duration as one positive number of minutes.');
 else put('Duration',min&&minutes<min||max&&minutes>max?'conflict':'pass','Planned '+minutes+' minutes; allowed '+(min??'any')+'–'+(max??'any')+' minutes.');
 for(const [key,limitKey] of [['title','titleLimit'],['abstract','abstractLimit']]){
  const limit=positiveInteger(d[limitKey]),length=charCount(d[key]);
  put(key,!limit||!d[key]?'unknown':length>limit?'conflict':'pass',!limit?'No valid sourced character limit entered.':!d[key]?'Draft field missing.':length+' / '+limit+' characters.');
 }
 const required=String(d.ruleRequired||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
 if(!required.length)put('Required fields','unknown','No required fields entered.');
 else for(const key of new Set(required)){
  if(!proposalKeys.includes(key))put('Required field: '+key,'unknown','Not a recognized builder field; verify manually.');
  else put('Required field: '+key,String(d[key]||'').trim()?'pass':'conflict',String(d[key]||'').trim()?'Entered (content not evaluated).':'Required field missing.');
 }
 return result;
}
function coachChecklist(d){
 const list=preflight(d).filter(x=>x.status==='conflict').map(x=>({kind:'Rule conflict',text:x.field+': '+x.message}));
 if(!d.title||!d.abstract)list.push({kind:'Draft',text:'Write the title and abstract in your own words.'});
 if(!d.aud||!d.takeaways)list.push({kind:'Audience',text:'Identify an audience and one transferable action or insight.'});
 if(!d.evidence)list.push({kind:'Evidence',text:'Describe your own role, concrete artifacts, evidence and limitations.'});
 if(!d.novelty)list.push({kind:'Angle',text:'Name the specific problem, tradeoff or lesson; compare prior programme if available.'});
 if(!d.criteria||!d.eventUrl)list.push({kind:'Event fit',text:'Add official CFP criteria and source before rating fit.'});
 if(!d.outline||!d.duration)list.push({kind:'Feasibility',text:'Outline timing, demo or exercise and prerequisites.'});
 if(!d.claimNotes)list.push({kind:'Claim audit',text:'Identify any claim that needs support; record the source and uncertainty.'});
 if(!d.ruleSource)list.push({kind:'Rules',text:'Verify submission constraints and enter sourced rules.'});
 return list.slice(0,3);
}
const interviewTopics=[
['typescript','\\besm\\b|tsconfig|typescript.*migration',
 'Which real TypeScript migration did you personally perform or review? What was your role and what failed before migration?',
 'Can you show a before/after tsconfig and tested Node/TypeScript versions, including an import or module-resolution failure?',
 'Which migration ordering decision would you recommend differently from a generic ESM introduction, and why?',
 'Which concrete configuration trade-off or counterexample can you demonstrate beyond an explanation of ESM internals?'],
['oss','burnout|open.source collaboration|open.source is brutal',
 'Can you describe one collaboration or burnout-related incident you experienced, without revealing private contributor information? What was your role?',
 'What did you actually change in your working practice, and what observable outcome or limitation followed?',
 'What one non-obvious lesson would differ from general advice to communicate better or set boundaries?',
 'What would a new contributor and a maintainer each do differently after hearing your example?'],
['motion','view.transition|declarative.*animation|react.*transition',
 'Which React transition did you implement or test yourself, and in which React/browser versions?',
 'Can you show a minimal reproduction, a fallback or a case where snapshots or CSS animation did not behave as expected?',
 'What makes your example different from a standard page-navigation View Transition tutorial?',
 'When would you avoid the experimental React integration and use a simpler CSS approach?'],
['cryptography','bitvm|zerogc|garbled circuit',
 'What was your own contribution to the garbling construction, proof or implementation, separate from the team’s work?',
 'Can you provide the paper, benchmark setup, comparison baseline, hardware and security assumptions supporting the reported runtime and communication?',
 'Which exact property is new relative to prior BitVM garbling work, and under what assumptions does it hold?',
 'What counterexample or trade-off limits the zero-ciphertext claim, e.g. computation, circuit assumptions or setup?'],
['docs','bitcoin dev kit|documenting bdk|bdk.*documentation',
 'Which BDK documentation systems or artifacts did you personally build, maintain or decide on?',
 'Can you show a concrete example of keeping one multi-language API or sample app synchronized, with feedback or limitations?',
 'Which documentation strategy did your team reject or change and what made the alternative better for BDK?',
 'What pattern is transferable to other multi-repository projects rather than specific to the tools named in your talk?'],
['payments','bip.353|dnssec|human.readable bitcoin payment',
 'Which portion of the embit, Rust proof-validation or SeedSigner integration did you personally implement or test?',
 'Can you point to code, a spec section or a reproducible wallet verification scenario, including an invalid proof or failure case?',
 'What implementation decision differs from a generic overview of human-readable payments or DNSSEC?',
 'Which security, privacy or UX trade-off would another wallet implementer need to evaluate before reusing your approach?'],
['atdd','\\batdd\\b|acceptance.test.driven|ai.era acceptance',
 'What team or automated-test scenario did you personally observe where agent-written tests passed but missed the intended behavior?',
 'Can you share an anonymized acceptance criterion, Playwright example and observed outcome—or say clearly if this is a proposed workflow?',
 'What differs from conventional TDD or general guardrails for agent-generated tests?',
 'Under what conditions would ATDD fail to add value or require human judgment?'],
['rendering','production html rendering|rendering engine|healthy rendering|vue/nuxt',
 'What part of the production rendering overhaul did you personally own or implement?',
 'Which before/after rendering, runtime or compatibility measurements are available, and what were the baseline and scope?',
 'What unexpected architecture decision led you from framework-based rendering to HTML output instead of simply tuning the old stack?',
 'Which constraints would make the AST/ISR approach a poor choice for another team?'],
['engines','javascript engines|javascript engine|\\bv8\\b|javascriptcore',
 'What implementation research, experiment, source-code reading or profiling did you personally do?',
 'Can you show a bounded code example or engine reference with versions and conditions, rather than a broad speed claim?',
 'Which mechanism beyond “JIT makes it fast” would a developer learn that is not already in standard engine explainers?',
 'Can you demonstrate an example where the optimization does not apply or performance becomes counterintuitive?'],
['testing','ui/api|ui and api|ui.*api testing|testing boundary|playwright.*postman',
 'Was the cart/API failure a real incident you investigated, an anonymized case or a hypothetical example? What did you personally do?',
 'Can you show a reproducible UI and API check that catches different failures, including the test boundary and assumptions?',
 'Which concrete layer-selection decision differs from a generic test pyramid talk?',
 'When would adding another API or UI test be redundant, and what trade-off illustrates your approach?'],
['markets','prediction market|aggeus',
 'What did you personally design or implement in the protocol, and what is currently working versus conceptual?',
 'Can you show a transaction flow, specification or reproducible demo and state the actual trust and custody assumptions?',
 'What architectural choice distinguishes this from existing Bitcoin-native prediction-market approaches?',
 'Which settlement, privacy or liquidity limitation should developers understand instead of assuming permissionless means risk-free?'],
['silent','silent payment',
 'Which part of Silent Payments development, review or wallet adoption have you directly worked on?',
 'Can you show a real or reproducible sender/receiver integration workflow, adoption obstacle or source supporting the claims?',
 'What adoption or wallet-workflow lesson goes beyond other talks explaining the payment mechanism?',
 'What practical scanning, UX or privacy trade-off will you address that a protocol overview might omit?'],
['vertical','vertical.writing|vertical writing|vertical editor',
 'What did you personally implement or investigate in the vertical-writing editor?',
 'Can you show a reproducible browser editing limitation or supported/unsupported interaction with versions and an example?',
 'Which editing-specific problem remains after CSS already supports vertical display?',
 'What lesson from input, selection or editing behaviour would browser or CSS practitioners not learn from a typography overview?'],
['frameworks','frontend frameworks|ui frameworks|ui framework',
 'Which frameworks, codebases or implementations have you actually used or examined, and in what capacity?',
 'Can you provide a concrete example comparing the same UI behaviour under two approaches, with limitations rather than invented benchmarks?',
 'What decision about JSX/templates, virtual DOM or fine-grained reactivity will this talk help someone make?',
 'What observation challenges a common framework-history narrative, and what evidence supports it?'],
['forks','history of forks|history.*forks',
 'Which specific forks are you referring to, and which original records or primary sources support your account?',
 'Are you speaking as a participant or historian? What can you substantiate about the events without presenting others’ experience as your own?',
 'What precise historical question or misconception will the audience be able to understand after this talk?',
 'Which two documented events or consequences make that lesson distinctive rather than a general chronology?'],
['grants','development grants|development fund|grants ama|funding freedom technology',
 'What is your role in grant evaluation or builder support, and which guidance can you share publicly?',
 'Can you link the current official grant criteria or dated funding figures and clarify what cannot be discussed?',
 'What practical application or project-design mistake can you explain without exposing confidential applicants?',
 'What will builders learn that they cannot get from reading the grant programme’s public information alone?']
];
const genericInterview=[
 'What specific part of this work did you personally do, review or observe? Separate individual contribution from team outcomes.',
 'What concrete artifact, dated primary source, reproducible example or evidence can you share? What are its limitations?',
 'What specific insight, trade-off or lesson differs from a standard introduction to this topic?',
 'What alternative approach or counterexample can you compare, and why would this conference’s audience find the distinction useful?'
];
const interviewSlots=[['role','credibility','Personal contribution'],['artifact','credibility','Evidence and limitations'],['contrast','differentiation','Distinctive angle'],['boundary','differentiation','Trade-off and transfer']];
// CFP Coach Industry Context Layer v1.0: deterministic, offline, no rubric change.
const industryProfiles={
 wine:{label:'Wine & wine tourism',actor:'winery, wine business or destination',audience:'winery or destination operator',fallback:['wine business or visitor experience','sales, visitation or retention evidence','the usual wine-business approach','region, season, price segment or producer size'],topics:[
 ['retention',/wine club|churn|membership|retention/i,'wine club or membership programme','renewal rate, churn cohort, margin or repeat purchases','discount-led wine clubs','cohort, club size or pricing model'],
 ['wholesale',/wholesale|distribut|retail route/i,'wholesale or distribution strategy','sell-through, distribution costs, channel mix or retailer evidence','the existing route to market','market, portfolio, distributor access or winery scale'],
 ['partnerships',/partner|collaborat.*brand|co-brand/i,'winery partnership or brand collaboration','partner contribution, attributable bookings, sales or referrals','an ordinary sponsorship or collaboration','partner fit, attribution, budget or season'],
 ['sustainability',/sustainab|certification|destination management/i,'sustainable destination or winery initiative','certification scope, stakeholder participation, visitor or environmental evidence','a conventional destination promotion or sustainability claim','local regulation, capacity, season or measurement boundary'],
 ['visitor_research',/survey|visitor expectation|visitor motivation|tourism trends|research/i,'wine-tourism research or visitor study','sampling frame, survey method, visitor segments or visitor-behaviour data','assumptions about wine tourists','market, sampling bias, season or domestic versus international visitors'],
 ['visitor_experience',/airbnb|hospitality|guest experience|wine brand experience|sense of place|visitor|tasting|tourism/i,'guest experience or wine-tourism offer','bookings, visitor feedback, repeat visits, conversion or operational evidence','a standard tasting, visit or destination listing','seasonality, visitor type, location or staffing'],
 ['market',/market outlook|benchmark|dtc|sales trend|market data/i,'wine-market analysis or benchmarking','data source, sample period, channel definitions and benchmark comparability','an industry-average or general market commentary','market, time period, channel or producer scale']
 ]},
 gastro:{label:'Gastronomy, hospitality & travel',actor:'restaurant, hotel or foodservice operation',audience:'operator or onsite manager',fallback:['hospitality operation','service, covers, cost or guest feedback','a standard hospitality operating practice','shift, staffing, outlet size or season'],topics:[
 ['food_cost',/food cost|menu engineering|inventory|supplier purchasing/i,'menu or food-cost intervention','food-cost percentage, waste, item contribution margin or purchasing records','cutting quality or blanket cost cuts','menu mix, supplier prices, volume or season'],
 ['shift_margin',/margin|cover count|average check|operational waste/i,'shift-level service or margin improvement','covers, average check, labor cost, waste or contribution margin','a generic cost-saving programme','shift, demand, headcount or outlet size'],
 ['metrics',/metric|essential.*numbers|kpi/i,'restaurant performance measurement','metric definition, baseline, reporting frequency and decisions changed','tracking numbers without operational decisions','seasonality, data completeness or outlet mix'],
 ['team_roles',/accountability|roles|team retention|clarif.*function/i,'restaurant team role or accountability change','turnover, shift consistency, handoff issues or manager feedback','a standard job description or top-down accountability approach','team size, franchise structure or staffing constraints'],
 ['mentoring',/mentor|mentorship/i,'frontline mentoring programme','mentor participation, readiness checks, feedback or retention evidence','informal shadowing or one-off training','mentor capacity, shift coverage or staff turnover'],
 ['learning_budget',/budget|learning roadmap|prioriti|90.day|learning campaigns/i,'hospitality training investment or roadmap','training cost, time saved, participation, performance indicators or implementation record','an ad hoc training calendar or volume-based ROI claim','location count, budget, staffing coverage or implementation timeline'],
 ['training',/train|microlearning|frontline|workforce|cross.training/i,'restaurant frontline training intervention','time to proficiency, observed service behavior, retention or quality checks','standard induction or passive course delivery','staff turnover, language, device access or shift length']
 ]},
 hr:{label:'Coaching, HR & L&D',actor:'team, client population or learning programme',audience:'coach, HR or L&D practitioner',fallback:['coaching or learning intervention','behavioral indicators, participant feedback or relevant research','a standard learning or coaching approach','context, consent, accessibility or measurement limits'],topics:[
 ['ethics',/client agency|core competency|directing the client|knowledge sharing/i,'coaching practice or competency application','competency mapping, anonymized supervision feedback or permissioned practice example','directive advice rather than client-led coaching','consent, confidentiality, professional scope or client autonomy'],
 ['ai_coaching',/neuroscience|ai coaching|ai leadership|human and ai|judgment and ai/i,'AI-assisted coaching or coaching research','study design, anonymized observations, consent and evidence of limitations','AI replacing human judgment or conventional coaching','privacy, consent, professional competence or untested efficacy claims'],
 ['measurement',/measure|xapi|dashboard exercise|learning measurement/i,'learning measurement system','metric definitions, data quality, baseline and decision-use evidence','completion rates without meaningful outcome evidence','privacy, attribution, measurement burden or data quality'],
 ['rollout',/ecosystem|rollout|global sales learning/i,'learning ecosystem or rollout','learner reach, adoption, localization feedback or observed behavior change','a content-only rollout','local context, governance, access or scale'],
 ['behavior',/employee.led|real work|gamif|simulation|modernization|behavior change/i,'workplace learning or behavior-change intervention','baseline, observed behavior, business measure and confounding factors','training alone or a generic engagement claim','comparison group, job context, attribution or sustainability'],
 ['practice',/conversation|peer practice|facilitat|group coach|cultural intelligence|cultural lenses|guided reflection/i,'coaching or facilitated practice','permissioned observations, participant feedback, practice design or learning evidence','lecture-only learning or standard coaching exercise','confidentiality, culture, accessibility or participant safety']
 ]},
 marketing:{label:'Marketing & PR',actor:'brand, client or campaign team',audience:'marketing or communications practitioner',fallback:['campaign or communication programme','baseline, metric definition, attribution and permissioned result','a conventional campaign or marketing claim','channel, audience, spend or attribution window'],topics:[
 ['content',/content pipeline|content engine|editorial|research.led|technical expert|modular campaign/i,'content production or research-led campaign','content reuse, time-to-publish, source quality, engagement or conversion','one-off content or volume-first publishing','expert availability, editorial standards, budget or attribution'],
 ['attribution',/pipeline|crm audit|attribution|sales outcome|roi/i,'campaign or event-to-pipeline measurement','sourced versus influenced pipeline, attribution window, baseline and CRM data quality','vanity metrics or last-touch attribution','sales cycle, spend, audience and attribution limitations'],
 ['virality',/virality|viral|creator.*brand/i,'content distribution or viral campaign','reach quality, engagement, conversion, measurement window or comparison','reach-only or trend-chasing tactics','platform, audience, paid distribution or algorithm changes'],
 ['trust',/trust|attention|thought leadership|buyer confidence/i,'trust or thought-leadership strategy','buyer feedback, trust indicators, relationship measures or conversion evidence','attention or impression-based success','audience, time horizon, measurement validity or confounding factors'],
 ['voice',/brand voice|voice chart|tone of voice/i,'brand voice or editorial system','briefs, consistency checks, review cycles or audience feedback','generic voice adjectives or unreviewed automation','brand context, channel, localization or approval process'],
 ['video',/video|visual explanation|linkedin/i,'video content workflow','production effort, retention, engagement, conversion or comparison across formats','one-off production or generic repurposing','channel, budget, audience or production capacity']
 ]},
 events:{label:'Event management',actor:'event, venue, production or agency team',audience:'event planner or organizer',fallback:['event delivery decision','attendee feedback, budget, incident logs or sponsor outcomes','the usual event-delivery approach','venue, audience, budget, format or accessibility'],topics:[
 ['accessibility',/accessible|accessibility|caption/i,'event accessibility provision','accessibility checks, user feedback, caption quality or incident evidence','technology-only or compliance-only accessibility','language, venue, disability needs, consent or fallback provision'],
 ['sponsor',/sponsor|hosted.buyer|booth|curated meetings/i,'sponsor or hosted-buyer programme','qualified meetings, renewal, sponsor objectives, spend or attribution','booth size, impressions or generic branding exposure','sponsor goals, guest mix, cost or attribution window'],
 ['platform',/platform|non.developer|internal tools/i,'event operations platform or system','adoption, reliability, manual work saved, costs or failure logs','buying a standard tool or manual workflows','security, maintenance, integration, scale or fallback'],
 ['scale',/scaling|global event|multi.country|local gathering/i,'multi-event or international programme','event count, operating cost, local adaptation, consistency or failure record','replicating one event format everywhere','market, team capacity, venue or operational complexity'],
 ['measurement',/rebooking|event impact|measurement|engagement data|attendance/i,'event measurement or impact evaluation','qualified engagement, rebooking, stakeholder objectives, baseline or reporting evidence','attendance totals or fragmented reporting','data completeness, privacy, event format or attribution'],
 ['production',/production|immersive|budget|lighting|\bav\b/i,'event production or experience design','production schedule, budget trade-offs, supplier coordination or attendee feedback','late coordination or simply increasing production spend','venue, safety, timeline, budget or supplier limitations'],
 ['human',/human creativity|empathy|automation|intuition/i,'human-centered event design','participant feedback, facilitator observations or a documented design comparison','automation-first or technology for its own sake','accessibility, staffing, audience preferences or privacy']
 ]}
};
function industryKey(value){
 const v=String(value||'').trim().toLowerCase();
 if(v==='standard'||v==='none')return '';
 if(/^(wine)(\b|\s|&)/.test(v))return 'wine';
 if(/^(gastro|hospitality|restaurant)/.test(v))return 'gastro';
 if(/^(hr\b|coaching|learning|l&d)/.test(v))return 'hr';
 if(/^marketing/.test(v))return 'marketing';
 if(/^events?\b/.test(v))return 'events';
 return '';
}
function industryInterview(input,ratings={}){
 // Manual override always takes precedence; auto uses selected conference metadata only.
 const mode=input.industryMode||'auto',key=mode==='auto'?industryKey(input.industry):industryKey(mode),p=industryProfiles[key];
 if(!p)return null;
 const title=String(input.title||'')+' '+String(input.topicHint||''),abstract=String(input.abstract||'');
 const hit=p.topics.find(t=>t[1].test(title))||p.topics.find(t=>t[1].test(abstract));
 const [subject,evidence,alternative,limit]=hit?hit.slice(2):p.fallback;
 const programKnown=Boolean(input.programme&&input.programmeSource);
 // All prompts ask, never assert the speaker owns the claimed work or achieved an outcome.
 const qs=[
 {id:'role',dimension:'credibility',label:'Personal contribution',question:'Which '+p.actor+' was involved in the '+subject+', if any? What did you personally do, observe or research, versus the team or a cited source?',needs:'Name the context without exposing confidential clients; distinguish experience, research and hypothesis.'},
 {id:'artifact',dimension:'credibility',label:'Evidence and limitations',question:'What evidence can you share for the '+subject+' — for example, '+evidence+'? What was the baseline or method, and what remains uncertain?',needs:'Ask for a shareable source or limitation; examples are possible measures, not claimed results.'},
 {id:'contrast',dimension:'differentiation',label:'Distinctive angle',question:'What specifically distinguishes your '+subject+' from '+alternative+'? Can you show a meaningful comparison, failure or decision that supports this difference?',needs:programKnown?'Compare only against the cited historical programme; current overlap is unknown.':'No sourced prior programme: compare with common approaches; conference-specific novelty remains unknown.'},
 {id:'boundary',dimension:'differentiation',label:'Trade-off and transfer',question:'Where would your '+subject+' not transfer directly — considering '+limit+'? What would you recommend instead, and why?',needs:'Identify constraints, risks and when an alternative is more appropriate.'},
 {id:'takeaway',dimension:'audience',label:'Practical audience value',question:'What could a '+p.audience+' specifically do after this session about the '+subject+'? What example, exercise, decision aid or next step fits the session format?',needs:'Ask for one actionable and feasible outcome, not a promise of results.'}
 ];
 const c=ratings.evidence,a=ratings.angle,first=Number.isInteger(c)&&Number.isInteger(a)&&a<c?'differentiation':'credibility';
 qs.sort((x,y)=>Number(y.dimension===first)-Number(x.dimension===first));
 return {industry:key,industryName:p.label,industrySource:mode==='auto'?'conference metadata':'manual selection',topic:hit?hit[0]:'industry-general',programKnown,priority:first,ratings:{evidence:Number.isInteger(c)?c:null,angle:Number.isInteger(a)?a:null},questions:qs};
}

function interviewQuestions(input,ratings={}){
 const specialized=industryInterview(input,ratings);if(specialized)return specialized;
 const title=String(input.title||'').trim(),ab=String(input.abstract||'').trim(),context=String(input.topicHint||'')+' '+title;
 const find=x=>interviewTopics.find(t=>new RegExp(t[1],'i').test(x));
 const titleHit=find(context),hit=titleHit||find(ab),questions=hit?hit.slice(2):genericInterview;
 const programKnown=Boolean(input.programme&&input.programmeSource);
 const result=interviewSlots.map(([id,dimension,label],i)=>({id,dimension,label,question:questions[i],needs:(id==='role'?'Separate own contribution from cited or team work.':id==='artifact'?'Request a source, context and limitations, not a claim.':id==='contrast'?(programKnown?'Compare with cited past programme notes; never assume current duplication.':'No sourced programme notes: compare with common approaches; conference-specific novelty remains unknown.'):'Ask for the actual comparison, limitation or counterexample.')}));
 const c=ratings.evidence,a=ratings.angle,first=Number.isInteger(c)&&Number.isInteger(a)&&a<c?'differentiation':'credibility';
 result.sort((x,y)=>Number(y.dimension===first)-Number(x.dimension===first));
 return {topic:hit?hit[0]:'generic',programKnown,priority:first,ratings:{evidence:Number.isInteger(c)?c:null,angle:Number.isInteger(a)?a:null},questions:result};
}
function interviewFollowup(question,answer={}){
 const status=answer.status||'unanswered',hasNote=Boolean(String(answer.note||'').trim()),hasSource=Boolean(String(answer.source||'').trim());
 if(status==='unanswered')return 'Answer, select not applicable, or mark that evidence is unavailable.';
 if(status==='none')return 'Do not assert this claim as established. Remove or narrow it, or explicitly label it as a question or hypothesis. No score increase.';
 if(status==='na')return 'Explain why this question does not apply; no automatic score change.';
 if(status==='team')return !hasNote?'Which part was yours and which was the team’s?':'Identify your specific contribution and permission to discuss team evidence. '+(!hasSource?'Add a shareable artifact or reference if available.':'Source noted; reviewer must check it.');
 if(status==='research')return !hasSource?'Cite a primary source and distinguish interpretation from your own work.':'Explain what the source actually supports and limitations; research is not firsthand implementation.';
 if(status==='hypothesis')return 'State how this would be tested and what remains unproven; do not present expected results as observations.';
 if(!hasNote)return 'Describe a concrete action, comparison or example and its limitations.';
 if(!hasSource)return 'Can you provide a source, artifact or reproducible example? If confidential, give a non-sensitive description or mark unavailable.';
 return 'Evidence and answer recorded; check source, permission, scope and rubric manually. No automatic score change.';
}


