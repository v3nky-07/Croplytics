// Explicit opt-in before any question, summary or photo goes to Gemini.
const notes={
 en:['Leaf photo','Send my question, crop estimate and optional photo to Google Gemini. Verify advice locally.','Print / Save PDF','Theme','Clear'],
 hi:['पत्ते की तस्वीर','मेरा सवाल, फसल अनुमान और वैकल्पिक फोटो Google Gemini को भेजें। स्थानीय विशेषज्ञ से सलाह जाँचें।','प्रिंट / पीडीएफ','थीम','साफ़ करें'],
 te:['ఆకు ఫోటో','నా ప్రశ్న, పంట అంచనా, ఎంచుకున్న ఫోటో Google Geminiకి పంపండి. స్థానిక నిపుణుడితో సరిచూసుకోండి.','ముద్రణ / పీడీఎఫ్','రంగులు','తొలగించు'],
 ta:['இலைப் படம்','என் கேள்வி, பயிர் மதிப்பீடு மற்றும் தேர்ந்தெடுத்த படத்தை Google Geminiக்கு அனுப்பவும். உள்ளூர் நிபுணரிடம் சரிபார்க்கவும்.','அச்சிடு / பிடிஎஃப்','தோற்றம்','அழி'],
 bn:['পাতার ছবি','আমার প্রশ্ন, ফসলের অনুমান ও ঐচ্ছিক ছবি Google Gemini-তে পাঠান। স্থানীয় বিশেষজ্ঞের সঙ্গে যাচাই করুন।','প্রিন্ট / পিডিএফ','থিম','মুছুন'],
 mr:['पानाचा फोटो','माझा प्रश्न, पिकाचा अंदाज आणि निवडलेला फोटो Google Gemini कडे पाठवा. स्थानिक तज्ज्ञांकडे खात्री करा.','छपाई / पीडीएफ','रंग','पुसा'],
 kn:['ಎಲೆಯ ಚಿತ್ರ','ನನ್ನ ಪ್ರಶ್ನೆ, ಬೆಳೆ ಅಂದಾಜು ಮತ್ತು ಆಯ್ದ ಫೋಟೋ Google Gemini ಗೆ ಕಳುಹಿಸಿ. ಸ್ಥಳೀಯ ತಜ್ಞರೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ.','ಮುದ್ರಿಸಿ / ಪಿಡಿಎಫ್','ಬಣ್ಣ','ಅಳಿಸಿ'],
 ml:['ഇലയുടെ ചിത്രം','എന്റെ ചോദ്യവും വിളയുടെ കണക്കും തിരഞ്ഞെടുത്ത ചിത്രവും Google Gemini-യിലേക്ക് അയയ്ക്കുക. പ്രാദേശിക വിദഗ്ധരോട് പരിശോധിക്കുക.','അച്ചടി / പിഡിഎഫ്','നിറം','മായ്ക്കുക'],
 pa:['ਪੱਤੇ ਦੀ ਤਸਵੀਰ','ਮੇਰਾ ਸਵਾਲ, ਫ਼ਸਲ ਦਾ ਅੰਦਾਜ਼ਾ ਅਤੇ ਚੁਣੀ ਤਸਵੀਰ Google Gemini ਨੂੰ ਭੇਜੋ। ਸਥਾਨਕ ਮਾਹਰ ਤੋਂ ਪੁਸ਼ਟੀ ਕਰੋ।','ਪ੍ਰਿੰਟ / ਪੀਡੀਐਫ','ਰੰਗ','ਮਿਟਾਓ'],
 gu:['પાનનો ફોટો','મારો પ્રશ્ન, પાકનો અંદાજ અને પસંદ કરેલો ફોટો Google Gemini ને મોકલો. સ્થાનિક નિષ્ણાત સાથે ચકાસો.','છાપો / પીડીએફ','રંગ','સાફ કરો'],
 or:['ପତ୍ରର ଫଟୋ','ମୋ ପ୍ରଶ୍ନ, ଫସଲ ଅନୁମାନ ଓ ଚୟନ କରିଥିବା ଫଟୋ Google Gemini କୁ ପଠାନ୍ତୁ। ସ୍ଥାନୀୟ ବିଶେଷଜ୍ଞଙ୍କ ସହ ଯାଞ୍ଚ କରନ୍ତୁ।','ଛାପନ୍ତୁ / ପିଡିଏଫ୍','ରଙ୍ଗ','ହଟାନ୍ତୁ']
};
async function jpeg(file){
    if(!['image/jpeg','image/webp','image/png'].includes(file.type)||file.size>8000000)throw Error();
    const image=await createImageBitmap(file);
    try{
        const canvas=document.createElement('canvas');
        const ratio=Math.min(1,960/Math.max(image.width,image.height));
        canvas.width=Math.max(1,Math.round(image.width*ratio));
        canvas.height=Math.max(1,Math.round(image.height*ratio));
        canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
        return canvas.toDataURL('image/jpeg',.78).split(',')[1];
    }finally{image.close();}
}
export function tools(id,put,lang,tr){
    const consent=id('consent'),photo=id('leaf'),thread=id('thread');
    let revision=0,enabled=false;
    const reset=()=>{
        revision++;thread.replaceChildren();photo.value='';consent.checked=false;
        photo.disabled=true;id('question').required=true;id('askForm').querySelector?.('button')?.removeAttribute('disabled');
    };
    consent.addEventListener('change',()=>{
        photo.disabled=!consent.checked;
        if(!consent.checked)reset();
    });
    photo.addEventListener('change',()=>{id('question').required=!photo.files.length;});
    id('clearChat').addEventListener('click',reset);
    id('report').addEventListener('click',()=>window.print());
    const theme=id('theme');
    function night(dark){
        document.documentElement.classList?.toggle('night',dark);
        theme.setAttribute('aria-pressed',String(dark));
        theme.textContent=dark?'☀':'☾';
    }
    night(localStorage.getItem('farm-night')==='1');
    theme.addEventListener('click',()=>{
        const dark=theme.textContent==='☾';
        night(dark);localStorage.setItem('farm-night',dark?'1':'0');
    });
    let generation=0;
    async function access(user){
        const token=++generation;
        enabled=false;id('remote').hidden=true;reset();
        if(!user)return;
        try{
            const r=await fetch('/api/user/advice',{headers:{Authorization:'Bearer '+await user.getIdToken()}});
            const data=await r.json();
            if(token===generation && r.ok && data.enabled===true){enabled=true;id('remote').hidden=false;}
        }catch{/* Local answers remain available. */}
    }
    function localize(){
        const [leaf,note,print,mode,clear]=notes[lang()];
        id('leafLabel').textContent=leaf;id('permission').textContent=note;
        id('report').textContent=print;theme.setAttribute('aria-label',mode);
        id('clearChat').textContent=clear;
        reset();
    }
    async function ask(user,q,rec,local){
        const token=revision, button=id('sendQuestion');
        const online=enabled&&consent.checked&&user;
        const file=online&&photo.files[0];
        const line=put(thread,'div','','exchange');
        if(thread.children.length>6)thread.firstElementChild.remove();
        put(line,'b',q||notes[lang()][0]);
        const reply=put(line,'p',online?'…':local);
        thread.scrollTop=thread.scrollHeight;
        if(!online)return;
        button.disabled=true;
        try{
            const context=JSON.stringify({crop:rec.crop.name,method:rec.model?'historical':'sample',
                estimatedTonnes:rec.totalYield,illustrativeGrossINR:rec.totalRevenue,
                seasonalGapMm:rec.water?.shortfall,soilFit:rec.score});
            const payload={lang:lang(),question:q,context,photo:file?await jpeg(file):undefined};
            const bearer=await user.getIdToken();
            if(token!==revision||!consent.checked)return;
            const r=await fetch('/api/user/advice',{method:'POST',headers:{Authorization:'Bearer '+bearer,'Content-Type':'application/json'},
                body:JSON.stringify(payload),signal:AbortSignal.timeout(26000)});
            if(!r.ok)throw Error();
            reply.textContent='Gemini · '+(await r.json()).answer;
        }catch{reply.textContent='Gemini · '+tr().failed;}
        finally{if(token===revision){button.disabled=false;photo.value='';id('question').required=true;thread.scrollTop=thread.scrollHeight;}}
    }
    return {access,ask,localize,reset};
}
