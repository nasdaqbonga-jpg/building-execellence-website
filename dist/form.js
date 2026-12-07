const form=document.getElementById('projectForm');
const steps=[...form.querySelectorAll('.form-step')];
const progressText=document.getElementById('progressText');
const progressBar=document.getElementById('progressBar');
let current=0;

function showStep(index){
  current=Math.max(0,Math.min(index,steps.length-1));
  steps.forEach((step,i)=>step.classList.toggle('active',i===current));
  progressText.textContent=`Step ${current+1} of ${steps.length}`;
  progressBar.style.width=`${((current+1)/steps.length)*100}%`;
  form.querySelector('.form-progress').scrollIntoView({behavior:'smooth',block:'center'});
}

function clearError(step){const old=step.querySelector('.form-error');if(old)old.remove()}
function validStep(step){
  clearError(step);
  const required=[...step.querySelectorAll('[required]')];
  const valid=required.every(input=>input.type==='radio'?form.querySelector(`[name="${input.name}"]:checked`):input.checkValidity());
  if(!valid){const error=document.createElement('p');error.className='form-error';error.textContent='Please complete this step before continuing.';step.appendChild(error);const first=required.find(input=>input.type==='radio'?!form.querySelector(`[name="${input.name}"]:checked`):!input.checkValidity());first?.focus()}
  return valid;
}

form.querySelectorAll('.next-button').forEach(button=>button.addEventListener('click',()=>{if(validStep(steps[current]))showStep(current+1)}));
form.querySelectorAll('.back-button').forEach(button=>button.addEventListener('click',()=>showStep(current-1)));

const size=document.getElementById('sizeRange');
const budget=document.getElementById('budgetRange');
const sizeOutput=document.getElementById('sizeOutput');
const budgetOutput=document.getElementById('budgetOutput');
document.querySelector('.verify-link')?.addEventListener('click',event=>{
  navigator.clipboard?.writeText(event.currentTarget.dataset.registration).catch(()=>{});
});
function formatSize(){sizeOutput.textContent=Number(size.value).toLocaleString('en-ZA')+' m²'+(size.value==='3000'?'+':'')}
function formatBudget(){budgetOutput.textContent='R'+Number(budget.value).toLocaleString('en-ZA')+(budget.value==='40000000'?'+':'')}
size.addEventListener('input',formatSize);budget.addEventListener('input',formatBudget);

function trackLeadSubmission(record){
  window.dataLayer=window.dataLayer||[];
  window.dataLayer.push({
    event:'building_execellence_lead',
    submission_id:record.submission_id,
    lead_source:'project_enquiry_form'
  });

  const ads=(window.BUILDING_EXECELLENCE_GOOGLE_SHEETS||{}).googleAds||{};
  if(!ads.conversionId||!ads.conversionLabel)return;

  window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};
  const tagId=String(ads.conversionId).startsWith('AW-')?String(ads.conversionId):`AW-${ads.conversionId}`;
  if(!document.querySelector(`script[data-google-tag="${tagId}"]`)){
    const script=document.createElement('script');
    script.async=true;
    script.src=`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tagId)}`;
    script.dataset.googleTag=tagId;
    document.head.appendChild(script);
    window.gtag('js',new Date());
    window.gtag('config',tagId);
  }
  window.gtag('event','conversion',{
    send_to:`${tagId}/${ads.conversionLabel}`,
    value:1.0,
    currency:'ZAR',
    transaction_id:record.submission_id
  });
}

form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(!validStep(steps[current]))return;
  const data=new FormData(form);
  const submitButton=form.querySelector('.submit-button');
  submitButton.disabled=true;submitButton.firstChild.textContent='Submitting… ';
  const record={preferred_start:data.get('start'),drawings_status:data.get('drawings'),size_sqm:Number(size.value),delivery_scope:data.get('scope'),indicative_budget_zar:Number(budget.value),full_name:data.get('name'),email:data.get('email'),mobile:`'${data.get('phone')}`,estate_or_suburb:data.get('location'),consent:data.get('consent')==='on',submission_id:makeId()};
  const config=window.BUILDING_EXECELLENCE_GOOGLE_SHEETS||{};
  if(config.webAppUrl){
    try{
      await fetch(config.webAppUrl,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(record)});
      trackLeadSubmission(record);
      steps[current].classList.remove('active');form.querySelector('.form-progress').hidden=true;form.querySelector('.form-success').hidden=false;return;
    }catch(error){
      submitButton.disabled=false;submitButton.firstChild.textContent='Request a private consultation ';
      clearError(steps[current]);const message=document.createElement('p');message.className='form-error';message.textContent='We could not submit your enquiry. Please try again.';steps[current].appendChild(message);return;
    }
  }
  const subject=`Private project enquiry — ${data.get('name')}`;
  const body=[`Name: ${data.get('name')}`,`Email: ${data.get('email')}`,`Mobile: ${data.get('phone')}`,`Estate / suburb: ${data.get('location')}`,`Preferred start: ${data.get('start')}`,`Drawing status: ${data.get('drawings')}`,`Approximate size: ${formatValue(size.value,' m²')}`,`Delivery scope: ${data.get('scope')}`,`Indicative budget: R${Number(budget.value).toLocaleString('en-ZA')}${budget.value==='40000000'?'+':''}`].join('\n');
  const link=`mailto:s.h.gumede@buildingexecellence.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  document.getElementById('successEyebrow').textContent='ENQUIRY PREPARED';document.getElementById('successTitle').textContent='Thank you. Your project brief is ready.';document.getElementById('successMessage').textContent='Your email application will open with the project details completed. Send it and our team will contact you privately after review.';document.getElementById('emailEnquiry').href=link;document.getElementById('emailEnquiry').hidden=false;
  steps[current].classList.remove('active');form.querySelector('.form-progress').hidden=true;form.querySelector('.form-success').hidden=false;
  window.location.href=link;
});
function makeId(){return (window.crypto&&typeof crypto.randomUUID==='function')?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12)}
function formatValue(value,suffix){return Number(value).toLocaleString('en-ZA')+suffix+(value==='3000'?'+':'')}
