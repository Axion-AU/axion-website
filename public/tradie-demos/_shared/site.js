/* Progressive-enhancement utilities for Axion tradie sites.
   Zero dependencies; every core call/email action works without JS. */

(function () {
  document.documentElement.classList.add('has-js');

  function setStatus(region, text) {
    if (!region) return;
    region.textContent = text;
  }

  /* 1. Copy phone number */
  var copyButtons = document.querySelectorAll('[data-copy-phone]');
  for (var i = 0; i < copyButtons.length; i++) {
    (function (btn) {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
        btn.style.display = 'none';
        return;
      }
      var phone = btn.getAttribute('data-copy-phone') || '';
      var defaultLabel = btn.getAttribute('data-label') || btn.textContent.trim();
      var labelSpan = btn.querySelector('[data-copy-label]');
      var statusId = btn.getAttribute('data-status-id');
      var statusRegion = statusId ? document.getElementById(statusId) : null;
      var resetTimer = null;

      btn.addEventListener('click', function () {
        navigator.clipboard.writeText(phone).then(
          function () {
            btn.setAttribute('data-copied', 'true');
            if (labelSpan) labelSpan.textContent = 'Number copied';
            setStatus(statusRegion, 'Phone number ' + phone + ' copied to clipboard.');
            if (resetTimer) clearTimeout(resetTimer);
            resetTimer = setTimeout(function () {
              btn.removeAttribute('data-copied');
              if (labelSpan) labelSpan.textContent = defaultLabel;
            }, 2200);
          },
          function () {
            setStatus(statusRegion, 'Could not copy automatically. Number: ' + phone);
          }
        );
      });
    })(copyButtons[i]);
  }

  /* 1b. Lazy-load below-hero photography (v3.4): images after the first
     in <main> load lazily; the first (hero/logo) keeps default priority. */
  var mainImgs = document.querySelectorAll('main img');
  for (var k = 1; k < mainImgs.length; k++) {
    if (!mainImgs[k].hasAttribute('loading')) {
      mainImgs[k].setAttribute('loading', 'lazy');
    }
    if (!mainImgs[k].hasAttribute('decoding')) {
      mainImgs[k].setAttribute('decoding', 'async');
    }
  }

  /* 2. Zero-backend mailto estimate / job-list helper */
  var forms = document.querySelectorAll('[data-mailto-form]');
  for (var j = 0; j < forms.length; j++) {
    (function (form) {
      var targetEmail = form.getAttribute('data-mailto-email') || '';
      var businessName = form.getAttribute('data-business-name') || '';
      var errorBox = form.querySelector('[data-form-error]');
      var resultBox = form.querySelector('[data-form-result]');
      var fallbackLink = form.querySelector('[data-mailto-fallback]');
      var summaryPre = form.querySelector('[data-mailto-summary]');
      var copySummaryBtn = form.querySelector('[data-copy-summary]');

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (errorBox) {
          errorBox.hidden = true;
          errorBox.textContent = '';
        }

        var serviceEl = form.querySelector('[name="service"]');
        var suburbEl = form.querySelector('[name="suburb"]');
        var detailsEl = form.querySelector('[name="details"]');
        var phoneEl = form.querySelector('[name="caller_phone"]');

        var service = serviceEl ? serviceEl.value.trim() : '';
        var suburb = suburbEl ? suburbEl.value.trim() : '';
        var details = detailsEl ? detailsEl.value.trim() : '';
        var callerPhone = phoneEl ? phoneEl.value.trim() : '';

        var invalidField = null;
        if (!suburb) {
          invalidField = suburbEl;
        } else if (!details) {
          invalidField = detailsEl;
        }

        if (suburbEl) suburbEl.setAttribute('aria-invalid', suburb ? 'false' : 'true');
        if (detailsEl) detailsEl.setAttribute('aria-invalid', details ? 'false' : 'true');

        if (invalidField) {
          if (errorBox) {
            errorBox.textContent = !suburb
              ? 'Please enter your suburb so we know where the job is.'
              : 'Please add a short description of the job.';
            errorBox.hidden = false;
          }
          invalidField.focus();
          return;
        }

        var subjectParts = ['Quote request'];
        if (service) subjectParts.push(service);
        if (suburb) subjectParts.push(suburb);
        var subject = subjectParts.join(' - ');

        var lines = [
          'Hi ' + businessName + ',',
          '',
          'I would like a quote for the following job:',
          service ? 'Service: ' + service : null,
          'Suburb: ' + suburb,
          callerPhone ? 'Best phone number: ' + callerPhone : null,
          '',
          'Details:',
          details,
          '',
          '(Feel free to attach photos before sending if helpful.)'
        ].filter(function (line) {
          return line !== null;
        });

        var bodyText = lines.join('\n');
        var mailtoUrl =
          'mailto:' +
          encodeURIComponent(targetEmail) +
          '?subject=' +
          encodeURIComponent(subject) +
          '&body=' +
          encodeURIComponent(bodyText);

        if (fallbackLink) fallbackLink.setAttribute('href', mailtoUrl);
        if (summaryPre) summaryPre.textContent = 'To: ' + targetEmail + '\nSubject: ' + subject + '\n\n' + bodyText;
        if (resultBox) resultBox.hidden = false;

        window.location.href = mailtoUrl;
      });

      if (copySummaryBtn && summaryPre && navigator.clipboard) {
        copySummaryBtn.addEventListener('click', function () {
          navigator.clipboard.writeText(summaryPre.textContent || '').then(function () {
            copySummaryBtn.textContent = 'Message copied';
            setTimeout(function () {
              copySummaryBtn.textContent = 'Copy message text';
            }, 2200);
          });
        });
      }
    })(forms[j]);
  }
})();
