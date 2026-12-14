/* THOR Construction: "See your remodel" AI design concept tool.
   Flow: photo → resized on the device (strips location data) → /api/render →
   poll /api/render-status → before/after slider → optional "Send to Kyle"
   (Netlify Forms, with both images attached). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('viz-form');
  if (!form) return;

  var fileInput = $('viz-file'), preview = form.querySelector('.drop__preview'), emptyDrop = form.querySelector('.drop__empty'), changeBtn = form.querySelector('.drop__change');
  var errBox = $('viz-error'), goBtn = $('viz-go');
  var empty = $('viz-empty'), loading = $('viz-loading'), result = $('viz-result'), msg = $('viz-msg');
  var before = $('viz-before'), after = $('viz-after'), range = $('viz-range'), compare = $('viz-compare');
  var demoNote = $('viz-demo'), download = $('viz-download'), remainingNote = $('viz-remaining');

  var photo = null;     // data URL of the resized photo
  var concept = null;   // data URL of the concept
  var busy = false;

  var MAX_SIDE = 1280;
  var MESSAGES = ['Studying your room…', 'Keeping your walls and windows in place…', 'Choosing finishes…', 'Adding light and detail…', 'Almost there…'];

  function showError(text) { errBox.textContent = text; errBox.hidden = !text; }
  function setStage(which) {
    empty.hidden = which !== 'empty';
    loading.hidden = which !== 'loading';
    result.hidden = which !== 'result';
  }

  // ---------- Photo: decode, resize, re-encode (drops EXIF incl. GPS) ----------
  function loadPhoto(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(file.type || 'image/')) return reject(new Error('type'));
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
        var w = Math.round(img.naturalWidth * scale), h = Math.round(img.naturalHeight * scale);
        var c = document.createElement('canvas'); c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('decode')); };
      img.src = url;
    });
  }

  fileInput.addEventListener('change', function () {
    var f = fileInput.files && fileInput.files[0];
    if (!f) return;
    showError('');
    loadPhoto(f).then(function (dataUrl) {
      photo = dataUrl;
      preview.src = dataUrl; preview.hidden = false; emptyDrop.hidden = true; changeBtn.hidden = false;
    }).catch(function () {
      showError('That file couldn’t be opened. Please choose a JPEG or PNG photo (on iPhone, choose it from Photos).');
    });
  });
  changeBtn.addEventListener('click', function () { fileInput.click(); });

  // ---------- Create concept ----------
  function options() {
    var fd = new FormData(form);
    return { room: fd.get('room'), style: fd.get('style'), cabinet: fd.get('cabinet'), tile: fd.get('tile'), metal: fd.get('metal'), notes: fd.get('notes') || '', company: fd.get('company') || '' };
  }

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function demoConcept(src) {
    // Preview mode only: a warm, brighter version of the photo so the slider can be tried.
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        var c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
        var x = c.getContext('2d');
        x.filter = 'brightness(1.12) saturate(1.2) sepia(0.25) contrast(1.05)';
        x.drawImage(img, 0, 0);
        x.filter = 'none';
        x.fillStyle = 'rgba(20,20,19,.65)'; x.fillRect(0, c.height - 56, c.width, 56);
        x.fillStyle = '#f4f1ea'; x.font = '600 24px Inter, sans-serif'; x.fillText('PREVIEW MODE: AI not connected yet', 24, c.height - 20);
        resolve(c.toDataURL('image/jpeg', 0.86));
      };
      img.src = src;
    });
  }

  function poll(id) {
    var started = Date.now(), i = 0;
    return new Promise(function (resolve, reject) {
      (function tick() {
        msg.textContent = MESSAGES[Math.min(MESSAGES.length - 1, Math.floor((Date.now() - started) / 7000))];
        fetch('/api/render-status?id=' + encodeURIComponent(id), { cache: 'no-store' })
          .then(function (r) { return r.json(); })
          .then(function (d) {
            if (d.state === 'done' && d.image) return resolve(d.image);
            if (d.state === 'error') return reject(new Error(d.message || 'error'));
            if (d.state === 'missing' && i > 2) return reject(new Error('Something went wrong. Please try again.'));
            if (Date.now() - started > 150000) return reject(new Error('This is taking too long. Please try again.'));
            i++; setTimeout(tick, 2500);
          })
          .catch(function () { if (Date.now() - started > 150000) reject(new Error('Connection problem. Please try again.')); else setTimeout(tick, 4000); });
      })();
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    if (!photo) { showError('Please add a photo of your room first.'); fileInput.focus(); return; }
    showError(''); busy = true; goBtn.disabled = true; goBtn.textContent = 'Creating…';
    setStage('loading');
    if (window.matchMedia('(max-width: 1023px)').matches) loading.scrollIntoView({ behavior: 'smooth', block: 'center' });

    var body = options(); body.image = photo;
    fetch('/api/render', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.d.error || 'Something went wrong. Please try again.');
        if (res.d.demo) { demoNote.hidden = false; return wait(2500).then(function () { return demoConcept(photo); }); }
        demoNote.hidden = true;
        if (typeof res.d.remaining === 'number') {
          remainingNote.hidden = false;
          remainingNote.textContent = res.d.remaining > 0 ? 'You can create ' + res.d.remaining + ' more concept' + (res.d.remaining === 1 ? '' : 's') + ' today.' : 'That was your last free concept for today.';
        }
        return poll(res.d.id);
      })
      .then(showResult)
      .catch(function (err) { setStage(concept ? 'result' : 'empty'); showError(err.message); })
      .then(function () { busy = false; goBtn.disabled = false; goBtn.textContent = 'Create my concept'; });
  });

  // ---------- Result + slider ----------
  function setSplit(v) { compare.style.setProperty('--split', v + '%'); }
  range.addEventListener('input', function () { setSplit(range.value); });

  function showResult(img) {
    concept = img;
    var probe = new Image();
    probe.onload = function () { compare.style.aspectRatio = probe.naturalWidth + ' / ' + probe.naturalHeight; };
    probe.src = photo;
    before.src = photo; after.src = img;
    range.value = 50; setSplit(50);
    setStage('result');
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ---------- Save image ----------
  // iPhone/iPad: open the share sheet (Save Image → Photos). Computers: download the file.
  // Fallback: show the image full-screen with "press and hold → Save to Photos".
  function dataUrlToFile(dataUrl, name) {
    var parts = dataUrl.split(','), mime = (/data:([^;]+)/.exec(parts[0]) || [])[1] || 'image/jpeg';
    var bin = atob(parts[1]), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    var ext = mime === 'image/png' ? 'png' : 'jpg';
    return new File([arr], name + '.' + ext, { type: mime });
  }
  var saveView = $('viz-saveview');
  function showSaveView() {
    $('viz-saveimg').src = concept;
    saveView.hidden = false; document.body.classList.add('menu-open');
    $('viz-saveclose').focus();
  }
  $('viz-saveclose').addEventListener('click', function () { saveView.hidden = true; document.body.classList.remove('menu-open'); download.focus(); });
  saveView.addEventListener('click', function (e) { if (e.target === saveView) $('viz-saveclose').click(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !saveView.hidden) $('viz-saveclose').click(); });

  download.addEventListener('click', function () {
    if (!concept) return;
    var file = dataUrlToFile(concept, 'thor-design-concept');
    var isTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    if (isTouch && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: 'My THOR design concept' }).catch(function (err) {
        if (!err || err.name !== 'AbortError') showSaveView();
      });
      return;
    }
    if (isTouch) { showSaveView(); return; }
    var url = URL.createObjectURL(file);
    var a = document.createElement('a'); a.href = url; a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  });

  $('viz-again').addEventListener('click', function () {
    form.querySelector('.styles').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // ---------- Send to Kyle (Netlify Forms with files) ----------
  var send = $('send'), sendForm = $('send-form'), sendErr = $('send-error'), sendGo = $('send-go'), sendOk = $('send-ok');

  $('viz-send-open').addEventListener('click', function () {
    send.hidden = false;
    $('send-thumb').src = concept;
    send.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(function () { $('s-name').focus({ preventScroll: true }); }, 600);
  });

  function toJpegBlob(dataUrl, maxSide) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        var s = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
        var c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(resolve, 'image/jpeg', 0.85);
      };
      img.src = dataUrl;
    });
  }

  sendForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var missing = [];
    ['s-name', 's-email'].forEach(function (id) { var f = $(id); var ok = f.checkValidity(); f.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok) missing.push(f); });
    if (missing.length) { sendErr.textContent = 'Please add your name and a valid email.'; sendErr.hidden = false; missing[0].focus(); return; }
    if (!$('s-consent').checked) { sendErr.textContent = 'Please tick the box to send your photo and concept.'; sendErr.hidden = false; return; }
    sendErr.hidden = true; sendGo.disabled = true; sendGo.textContent = 'Sending…';

    var o = options();
    Promise.all([toJpegBlob(photo, 1600), toJpegBlob(concept, 1600)]).then(function (blobs) {
      var fd = new FormData();
      fd.append('form-name', 'ai-concept');
      ['name', 'email', 'phone', 'location', 'message'].forEach(function (k) { fd.append(k, sendForm.elements[k].value); });
      fd.append('room', o.room); fd.append('style', o.style);
      fd.append('finishes', ['cabinet: ' + o.cabinet, 'tile: ' + o.tile, 'fixtures: ' + o.metal, o.notes ? 'notes: ' + o.notes : ''].filter(Boolean).join('; '));
      fd.append('original', blobs[0], 'room-today.jpg');
      fd.append('concept', blobs[1], 'ai-concept.jpg');
      return fetch('/', { method: 'POST', body: fd });
    }).then(function (r) {
      if (!r.ok) throw new Error('send');
      sendOk.hidden = false; sendGo.hidden = true;
      Array.prototype.forEach.call(sendForm.querySelectorAll('.field, .field-row, .check'), function (el) { el.hidden = true; });
    }).catch(function () {
      sendErr.innerHTML = 'Sorry, that didn’t go through. Please try again, or email Kyle at <a href="mailto:thorconstructionco@gmail.com">thorconstructionco@gmail.com</a> with your photo.';
      sendErr.hidden = false; sendGo.disabled = false; sendGo.textContent = 'Send to Kyle';
    });
  });
})();
