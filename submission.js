(()=>{
 const endpoint='https://room302-submissions.newharp36.chatgpt.site/api/submit';
 const style=document.createElement('style');style.textContent=`#submission-dialog{width:min(580px,94vw);max-height:90vh;overflow:auto;border:3px solid #302430;border-radius:18px;padding:26px;background:#fff9ed;color:#302430;font:16px/1.65 system-ui}#submission-dialog::backdrop{background:#302430aa}#submission-dialog label{display:block;margin:16px 0}#submission-dialog select,#submission-dialog textarea{width:100%;font:inherit;padding:9px;border:1px solid #806379;border-radius:8px}#submission-dialog button{font:inherit;padding:9px 16px;border:2px solid #302430;border-radius:9px;background:#acd9ef;margin:8px 8px 0 0}#submission-dialog h2{margin-top:0}#submission-dialog input{width:18px;height:18px}#submission-dialog input[aria-invalid=true]{outline:2px solid #99455b;outline-offset:2px}#submission-dialog #submit-status:not(:empty){padding:8px 10px;background:#f9eedb;border-radius:6px}#submission-dialog [role=status]{white-space:pre-wrap;overflow-wrap:anywhere}`;document.head.append(style);
 style.textContent += `
   #submission-dialog .submission-choice {position:relative;margin:10px 0;color:#392d39}
   #submission-dialog .submission-choice label {
     display:grid;grid-template-columns:24px minmax(0,1fr);gap:12px;align-items:start;
     min-height:48px;margin:0;padding:12px;border:1px solid #c9b6be;border-radius:9px;cursor:pointer;
   }
   #submission-dialog .submission-choice > input[type=checkbox] {
     appearance:none;-webkit-appearance:none;position:absolute;inset:0;z-index:1;box-sizing:border-box;
     width:100%;height:100%;margin:0;opacity:0;cursor:pointer;
   }
   #submission-dialog .choice-mark {
     box-sizing:border-box;display:grid;place-items:center;width:24px;height:24px;margin-top:1px;
     border:2px solid #756372;border-radius:5px;background:white;color:white;
   }
   #submission-dialog .submission-choice input:checked + label {background:#f7ebf1;border-color:#88536b}
   #submission-dialog .submission-choice input:checked + label .choice-mark {background:#79455e;border-color:#79455e}
   #submission-dialog .submission-choice input:checked + label .choice-mark::after {
     content:'';width:6px;height:12px;border:solid currentColor;border-width:0 2px 2px 0;transform:translateY(-1px) rotate(45deg);
   }
   #submission-dialog .submission-choice input[aria-invalid=true] + label {border-color:#a74961}
   #submission-dialog .submission-choice input:focus-visible + label {outline:2px solid #314e79;outline-offset:2px}
 `;
 const dialog=document.createElement('dialog');dialog.id='submission-dialog';document.body.append(dialog);
 let sending=false;
 const text=(zh,en)=>lang==='en'?en:zh;
 document.addEventListener('click',e=>{if(!e.target.closest('[data-act="submit-story"]'))return;capture();open();});
 function choice(id, zh, en) {
  return `<div class="submission-choice"><input type="checkbox" id="${id}" required><label for="${id}"><span class="choice-mark" aria-hidden="true"></span><span>${text(zh,en)}</span></label></div>`;
 }
 function missingChoiceMessage(missing) {
  if (missing.length === 2) return text('请先勾选上面的两项确认，再点「确认投稿」。','Please tick both confirmations above before submitting.');
  return missing[0].id === 'submit-consent'
    ? text('请勾选「我自愿将当前故事和附图发送给项目作者」。','Please confirm that you wish to send this story to the author.')
    : text('请勾选「我有权分享这些内容」，再确认投稿。','Please confirm that you have the right to share this story.');
 }
 function open(){
  if(!current)return;
  dialog.innerHTML=`<h2>${text('把这段记忆寄给我','Send your memory')}</h2><p>${text('只有项目作者能查看原始投稿。提交不会自动公开，也不会发送邮件。保存草稿与正式投稿是两回事。','Only the project author can read your original submission. It will not be published automatically or sent by email. Saving a draft is separate from submitting it.')}</p><p>${text('请隐去真实姓名、地址和他人的私密身份；不要提交未经允许的他人照片。','Remove real names, addresses and other people’s private identities. Do not send other people’s photos without permission.')}</p><form id="submission-form" novalidate><label>${text('使用范围','Permission')}<select id="submit-permission"><option value="reference-only">${text('仅供作者内部参考','For the author’s private reference only')}</option><option value="anonymous-adaptation">${text('允许去标识改编与项目展示','Allow de-identified adaptation and project presentation')}</option></select></label><label>${text('不希望出现的内容（选填）','Boundaries (optional)')}<textarea id="submit-boundaries" maxlength="3000" rows="3"></textarea></label>${choice('submit-consent','我自愿将当前故事和附图发送给项目作者保存与阅读。','I voluntarily send this story and its images to the project author to store and read.')}${choice('submit-rights','我有权分享这些内容，并已保护故事中其他人的隐私。','I have the right to share this material and have protected other people’s privacy.')}<p id="submit-status" tabindex="-1" role="status" aria-live="polite"></p><button type="submit" id="send-story">${text('确认投稿','Submit')}</button><button type="button" id="cancel-submit">${text('继续修改','Keep editing')}</button></form>`;
  dialog.querySelector('form').onchange=event=>{
    if(event.target.type!=='checkbox')return;
    const form=event.currentTarget;
    if(!form.hasAttribute('data-check-choices')) return;
    const missing=Array.from(form.querySelectorAll('input[required]')).filter(input=>!input.checked);
    for(const input of form.querySelectorAll('input[required]')) {
      if(input.checked) input.removeAttribute('aria-invalid');
      else input.setAttribute('aria-invalid','true');
    }
    form.querySelector('#submit-status').textContent=missing.length ? missingChoiceMessage(missing) : '';
    if(!missing.length) form.removeAttribute('data-check-choices');
  };
  dialog.querySelector('#cancel-submit').onclick=()=>dialog.close();dialog.querySelector('form').onsubmit=send;dialog.showModal();
 }
 dialog.addEventListener('cancel',e=>{if(sending)e.preventDefault();});
 function newSubmissionCode() {
  if (typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
  const bytes = window.crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, byte => ('0' + byte.toString(16)).slice(-2)).join('');
  return [hex.slice(0,8), hex.slice(8,12), hex.slice(12,16), hex.slice(16,20), hex.slice(20)].join('-');
 }
 function postStory(payload, timeout = 60000) {
  return new Promise((resolve,reject)=>{
    const request = new XMLHttpRequest();
    request.open('POST',endpoint);
    request.timeout = timeout;
    // The Worker parses JSON from the body. This media type requires only one cross-origin request.
    request.setRequestHeader('Content-Type','text/plain;charset=UTF-8');
    request.onload = () => {
      let result = null;
      try { result = JSON.parse(request.responseText); } catch { /* A gateway may return HTML. */ }
      resolve({ok:request.status>=200 && request.status<300, status:request.status, result});
    };
    request.onerror = request.onabort = () => reject(new Error('network'));
    request.ontimeout = () => reject(new Error('timeout'));
    request.send(JSON.stringify(payload));
  });
 }
 function addConnectionCheck(container) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text('检查投稿连接','Check delivery connection');
  const note = document.createElement('p');
  note.setAttribute('role','status');
  container.append(button,note);
  button.onclick = async () => {
    button.disabled = true;
    note.textContent = text('正在检查连接，仅发送空请求…','Checking the connection with an empty request…');
    try {
      // The same endpoint must reject this empty body before it creates a submission.
      const {status,result} = await postStory({},12000);
      if (status === 400 && result && result.error === '请确认自愿提交、内容权利和使用范围。') {
        note.textContent = text('连接正常。此手机已收到投稿后台的应答。','Connected. This browser received a reply from the inbox.');
      } else {
        note.textContent = text('服务返回了意外响应，请将此状态告诉作者：','Unexpected service response. Tell the author this status: ') + status;
      }
    } catch (error) {
      note.textContent = error.message === 'timeout'
        ? text('连接超时。这次检查没有收到投稿后台的应答。','Timed out waiting for the inbox.')
        : text('连接失败。此浏览器在当前网络上无法读取投稿后台的应答。','This browser could not read the inbox response on this network.');
    } finally { button.disabled = false; }
  };
  return button;
 }
 function showDeliveryProblem(code, reason) {
  const status = dialog.querySelector('#submit-status');
  const detail = reason === 'timeout' ? text('等待时间已到。','The request timed out. ') : '';
  showStatus(detail + text('未收到回执。请保留此页，可以尝试切换网络或开启 VPN（科学上网）🚀，再点「确认投稿」。内容不变会沿用同一投稿编号。','No receipt yet. Keep this page open. Try switching networks or turning on a VPN 🚀, then tap Submit again. If the submission is unchanged, it will use the same reference code.'));
  const reference = document.createElement('p');
  reference.textContent = text('待核对编号（送达情况未知）：','Reference for checking delivery (unconfirmed): ') + code;
  status.append(reference);
  addConnectionCheck(status);
 }
 function showStatus(message) {
  const status = dialog.querySelector('#submit-status');
  status.textContent = message;
  status.focus();
 }
 async function send(e){
  e.preventDefault();if(sending || dialog.querySelector('#send-story').hidden)return;
  const missing = Array.from(dialog.querySelectorAll('input[required]')).filter(input => !input.checked);
  if (missing.length) {
    for(const input of missing) input.setAttribute('aria-invalid','true');
    dialog.querySelector('form').setAttribute('data-check-choices','');
    showStatus(missingChoiceMessage(missing));
    return;
  }
  const status=dialog.querySelector('#submit-status');
  let started=false;
  try {
  const box=document.createElement('div');box.innerHTML=current.html||'';box.querySelectorAll('script,style').forEach(x=>x.remove());
  const images=[...new Set([current.image,...Array.from(box.querySelectorAll('img'),x=>x.src)].filter(Boolean))];
  // Text is stored and displayed as text, never as submitted HTML.
  box.querySelectorAll('p,div,br').forEach(x=>x.append(document.createTextNode('\n')));
  const payload={alias:current.alias||'',title:current.title||'',topic:draftTopic(current),story:box.textContent.trim(),object:Object.values(current.toy||{}).filter(Boolean).join('\n'),images,permission:dialog.querySelector('#submit-permission').value,boundaries:dialog.querySelector('#submit-boundaries').value,consent:dialog.querySelector('#submit-consent').checked,rights:dialog.querySelector('#submit-rights').checked};
  if(!payload.story){showStatus(text('正文为空。点「继续修改」写下故事后，再回来投稿。','Choose Keep editing and write your story first.'));return;}
  if(images.length>2){showStatus(text('每次投稿最多附两张图片，请减少插图后重试。','Please include no more than two images.'));return;}
  const fingerprint=JSON.stringify(payload);if(current.submissionFingerprint!==fingerprint){current.submissionId=newSubmissionCode();current.submissionFingerprint=fingerprint;}
  payload.submissionCode=current.submissionId;sending=true;dialog.querySelectorAll('button').forEach(b=>b.disabled=true);status.textContent=text('正在寄出，请稍候…','Sending…');
   started=true;
   const {ok, result} = await postStory(payload);
   if (!ok || !result || !result.ok || result.receipt!==payload.submissionCode) {
     if (!ok && result && typeof result.error==='string') {
       showStatus(text('投稿未完成：','Submission incomplete: ') + result.error);return;
     }
     throw new Error('receipt');
   }
   status.textContent=text('投稿成功，已经送达作者的私密收件箱。原稿不会自动公开。\n请保存投稿编号，之后可用它向作者提出撤回：\n','Your submission has been received and will remain private.\nKeep this receipt if you want to ask the author to withdraw it:\n')+result.receipt;
   if(document.documentElement.classList.contains('phone')) {
     const copy = document.createElement('button'); copy.type='button'; copy.textContent=text('复制投稿编号','Copy receipt');
     copy.onclick=async()=>{try{await navigator.clipboard.writeText(result.receipt);copy.textContent=text('编号已复制','Receipt copied');}catch{copy.textContent=text('请长按上方编号复制','Press and hold the receipt above to copy');}};
     dialog.querySelector('#cancel-submit').before(copy); status.scrollIntoView({block:'center'});
   }
   dialog.querySelector('#send-story').hidden=true;dialog.querySelector('#cancel-submit').textContent=text('完成','Done');
  }catch(error){
    if (started) showDeliveryProblem(current.submissionId,error.message);
    else showStatus(text('这次未能开始发送。请先复制正文备份，再用手机系统浏览器打开网站重试。','Sending could not start. Copy your story first, then reopen the site in your system browser.'));
  }
  finally{sending=false;dialog.querySelectorAll('button').forEach(b=>b.disabled=false);}
 }
 if (new URLSearchParams(location.search).get('check') === 'delivery') {
  dialog.innerHTML = `<h2>${text('手机投稿连接检查','Delivery connection check')}</h2><p>${text('检查会向私密收件箱发送一个空请求。不会读取正文、照片或创建投稿。','This check sends an empty request. It does not read a story or photos or create a submission.')}</p><div class="delivery-check"></div><button type="button" class="finish-check">${text('返回网站','Return to site')}</button>`;
  const check = addConnectionCheck(dialog.querySelector('.delivery-check'));
  dialog.querySelector('.finish-check').onclick = () => dialog.close();
  dialog.showModal();
  check.click();
 }
})();
