 {/* Ayesha task start  */}
(function () {
  // REQUIREMENT: Part A — Lists (legacy content lists are rendered from arrays with map/forEach and stable record IDs).
  // REQUIREMENT: Part A — useState equivalent for legacy widgets is maintained in their React page owners; React pages use useState.
  // REQUIREMENT: Part B — Navigation (the current page is highlighted and aria-current is updated).
  // REQUIREMENT: Part B — Confirm before delete (destructive legacy actions ask before removal).
  // REQUIREMENT: Part B — Feedback (legacy save/delete actions announce results with the shared toast).
  /* ---------- helper functions ---------- */

  // REQUIREMENT: Part B — Submit feedback: prevent repeated submissions on legacy forms and show a brief saving state.
  // React-owned forms validate and disable their own submit buttons in their page components.
  var reactManagedForms = ['login-form', 'signup-form', 'admin-form', 'contact-form', 'cv-form', 'event-form', 'notes-form', 'exam-form', 'study-plan-form', 'updates-form', 'gpa-form', 'quick-task-form'];
  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (!form || reactManagedForms.indexOf(form.id) !== -1) return;
    if (form.dataset.submitting === 'true') {
      event.preventDefault();
      return;
    }
    form.dataset.submitting = 'true';
    form.setAttribute('aria-busy', 'true');
    var button = event.submitter || form.querySelector('button[type=submit], input[type=submit]');
    if (button) {
      button.dataset.originalSubmitText = button.textContent;
      button.disabled = true;
      if (button.tagName === 'BUTTON') button.textContent = 'Saving...';
    }
    window.setTimeout(function () {
      form.dataset.submitting = 'false';
      form.removeAttribute('aria-busy');
      if (button && button.isConnected) {
        button.disabled = false;
        if (button.dataset.originalSubmitText !== undefined) {
          button.textContent = button.dataset.originalSubmitText;
          delete button.dataset.originalSubmitText;
        }
      }
    }, 1000);
  }, true);

  // REQUIREMENT: Part B — Forms: show a field-level message for invalid legacy form controls.
  var fieldErrorNumber = 0;
  document.addEventListener('invalid', function (event) {
    var field = event.target;
    if (!field || !field.form || reactManagedForms.indexOf(field.form.id) !== -1) return;
    event.preventDefault();
    if (!field.id) field.id = 'unicircle-field-' + (++fieldErrorNumber);
    var errorId = field.id + '-validation-error';
    var error = document.getElementById(errorId);
    if (!error) {
      error = document.createElement('p');
      error.id = errorId;
      error.className = 'field-error-message';
      error.setAttribute('role', 'alert');
      field.insertAdjacentElement('afterend', error);
    }
    error.textContent = field.validationMessage || 'Please check this field.';
    field.setAttribute('aria-invalid', 'true');
    var describedBy = (field.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
    if (describedBy.indexOf(errorId) === -1) describedBy.push(errorId);
    field.setAttribute('aria-describedby', describedBy.join(' '));
  }, true);
  document.addEventListener('input', function (event) {
    var field = event.target;
    if (!field || !field.form || !field.id || !field.checkValidity()) return;
    var errorId = field.id + '-validation-error';
    var error = document.getElementById(errorId);
    if (error) error.remove();
    field.removeAttribute('aria-invalid');
    var describedBy = (field.getAttribute('aria-describedby') || '').split(/\s+/).filter(function (id) { return id && id !== errorId; });
    if (describedBy.length) field.setAttribute('aria-describedby', describedBy.join(' '));
    else field.removeAttribute('aria-describedby');
  }, true);

  // Find one HTML element using its CSS selector.
  var $ = function (selector) {
    return document.querySelector(selector);
  };

  // Find all matching elements and convert the result into a normal array.
  var $$ = function (selector) {
    return Array.prototype.slice.call(document.querySelectorAll(selector));
  };
  // Keep personal data separate for each logged-in account.
  function getStorageKey(key) {
    var privateKeys = ['ul_nh', 'ul_up', 'ul_cv', 'ul_po', 'ul_pc', 'ul_ex', 'ul_pl', 'ul_gpa_courses', 'ul_quick_tasks', 'ul_typing_results'];
    if (privateKeys.indexOf(key) === -1) return key;
    var email = null;
    try {
      email = JSON.parse(localStorage.getItem('ul_session') || 'null');
    } catch (error) {
      email = null;
    }
    var account = email || 'guest';
    return 'ul_user_' + encodeURIComponent(account) + '_' + key;
  }

  // Read saved data from localStorage. Return the default value if anything fails.
  // Read data using the correct account-specific storage key.
  function readStorage(key, defaultValue) {
    try {
      var savedValue = localStorage.getItem(getStorageKey(key));
      return savedValue ? JSON.parse(savedValue) : defaultValue;
    } catch (error) {
      return defaultValue;
    }
  }

  // Save data using the correct account-specific storage key.
  function saveStorage(key, value) {
    try {
      localStorage.setItem(getStorageKey(key), JSON.stringify(value));
    } catch (error) {
      // Ignore storage errors so the rest of the website can continue working.
    }
  }

  // REQUIREMENT: Section A — use the shared Axios service for API calls.
  // REQUIREMENT: Section C — the shared service adds the JWT Authorization header.
  function apiRequest(path, method, body) {
    if (!window.unicircleApiRequest) {
      return Promise.reject(new Error('The API service is not ready. Please refresh the page.'));
    }
    return window.unicircleApiRequest(path, method || 'GET', body);
  }

  // Convert special characters before placing user text inside HTML.
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      var replacements = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      };
      return replacements[character];
    });
  }

  // Create a simple unique ID for saved items.
  function createId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  // Add a zero before single-digit numbers (for example, 7 becomes 07).
  function padNumber(number) {
    return number < 10 ? '0' + number : '' + number;
  }

  // Check whether a link starts with http:// or https://.
  function isHttpUrl(url) {
    return /^https?:\/\//i.test(url || '');
  }

  // Show a small message at the bottom of the website.
  function showToast(message) {
    var element = $('#toast');
    element.textContent = message;
    element.classList.remove('hidden');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(function () {
      element.classList.add('hidden');
    }, 5000);
  }

  // API success messages include the HTTP response code returned by Express.
  function showApiToast(status, message) {
    showToast(String(status) + ': ' + message);
  }

  // Download a file created by the website.
  function downloadFile(blob, fileName) {
    var link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  // CSS connection: src/styles/sample.css styles #desktop-navigation and #mobile-navigation.
  // Source markup: src/legacy/header.html, mounted by src/components/LegacyHeader.jsx.
  /* ---------- navigation: the same six links as the supplied sample ---------- */
  var NAV = [['home', 'Home'], ['features', 'Features'], ['tools', 'Tools'], ['faq', 'FAQ'], ['blog', 'Blog'], ['contact', 'Contact']];
  var GROUP = {
  'notes-hub': 'features',
  updates: 'features',
  cv: 'features',
  events: 'features',
  roadmaps: 'features',

  study: 'tools',
  'gpa-calculator': 'tools',
  'quick-task-list': 'tools',
  'dark-mode': 'tools',
  'typing-speed-test': 'tools'
};
  var html = NAV.map(function (n) {
    return '<a href="#/' + n[0] + '" data-nav="' + n[0] + '" target="_blank" rel="noopener noreferrer">' + n[1] + '</a>';
  }).join('');
  $('#desktop-navigation').innerHTML = html;
  $('#mobile-navigation').innerHTML = html;

  /* ---------- dark mode ---------- */
  var dark = readStorage('ul_dark', null);
  if (dark === null) dark = !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  function applyTheme() {
    document.documentElement.classList.toggle('dark', dark);
    $('#theme-toggle-button').textContent = dark ? '☀️' : '🌙';
  }
  /* ---------- Theme controls ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    if (b.dataset.act === 'theme') {
      dark = !dark;
      saveStorage('ul_dark', dark);
      applyTheme();
    }
  });

  /*
 * ---------- HEADER AUTH DISPLAY ----------      
  Login and registration are handled by the
 * React Login component and AuthContext.      
  This script only reads the shared demo session
 * to update the original header.     
   The localStorage session is for frontend demonstration,
 * not production security. ----------
 */
  function me() {
    var e = readStorage('ul_session', null),
      u = readStorage('ul_users', {});
    return e && u[e] ? {
      email: e,
      name: u[e].name
    } : null;
  }
  function authUi() {
    var u = me();
    $('#auth').innerHTML = u ? '<span class="glass-card hidden rounded-full px-3 py-2 text-xs font-semibold sm:inline">👤 ' + escapeHTML(u.name.split(' ')[0]) + '</span><button id="out" class="button glass-card px-4 py-2">Log out</button>' : '<a href="#/login" target="_blank" rel="noopener noreferrer" class="button gradient-background px-4 py-2 text-white">Log in</a>';
    var o = $('#out');
    if (o) o.onclick = function () {
      window.dispatchEvent(new Event('uniloop-logout-request'));
      showToast('Logged out.');
    };
  }
  // React owns the login/register forms; 
  // this event asks the React component to select its default tab.
  function tab(t) {
    window.dispatchEvent(new CustomEvent('uniloop-auth-tab', {
      detail: t
    }));
  }
  window.addEventListener('uniloop-auth-change', authUi);

  /*
 * ---------- PAGE DISPLAY ADAPTER ----------      
  React Router owns the URL and navigation.
 * This function only shows the matching      
  preserved HTML section after React Router reports
 * a location change. ----------
 */
  var pages = $$('.page'),
    mobileNavigation = $('#mobile-navigation'),
    mobileMenuButton = $('#mobile-menu-button');
  function closeMenu() {
    mobileNavigation.classList.add('hidden');
    mobileNavigation.classList.remove('flex');
    mobileMenuButton.setAttribute('aria-expanded', 'false');
  }
  // Usability: keep the mobile menu button state and accessible label in sync.
  mobileMenuButton.setAttribute('aria-controls', 'mobile-navigation');
  mobileMenuButton.onclick = function () {
    var open = mobileNavigation.classList.toggle('hidden') === false;
    mobileNavigation.classList.toggle('flex', open);
    mobileMenuButton.setAttribute('aria-expanded', open);
    mobileMenuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  mobileNavigation.onclick = function (e) {
    if (e.target.closest('a')) closeMenu();
  };
  // Usability: keyboard users can dismiss the open mobile menu with Escape.
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !mobileNavigation.classList.contains('hidden')) {
      closeMenu();
      mobileMenuButton.focus();
    }
  });

  // Usability: ask for confirmation before any original sample delete/remove action.
  document.addEventListener('click', function (e) {
    var deleteButton = e.target.closest('[data-del], [data-rm], [data-task-delete]');
    if (deleteButton && !window.confirm('Are you sure you want to delete this item?')) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
  function route() {
    // Remove the query string before identifying the page, so routes like #/login?tab=up still open
    // the Login page.
    var routePath = (location.hash.replace(/^#\/?/, '') || 'home').split('?')[0];
    var parts = routePath.split('/'),
      page = parts[0];
    if (!document.getElementById('p-' + page)) page = 'home';

    // Protected legacy sections use this script's hash navigation, so enforce their
    // login check here instead of also guarding the same hash with React Router.
    // Save the requested page so Login.jsx can return the user here after sign-in.
    if (['notes-hub', 'updates', 'cv', 'study', 'gpa-calculator', 'quick-task-list', 'typing-speed-test'].indexOf(page) !== -1 && !me()) {
      sessionStorage.setItem('ul_next', page);
      location.hash = '#/login';
      return;
    }
    pages.forEach(function (p) {
      p.classList.toggle('active', p.id === 'p-' + page);
    });
    $$('[data-nav]').forEach(function (a) {
      var isCurrent = a.dataset.nav === (GROUP[page] || page);
      a.classList.toggle('on', isCurrent);
      // Usability: expose the active page to assistive technology, not only by color.
      if (isCurrent) a.setAttribute('aria-current', 'page');else a.removeAttribute('aria-current');
    });
    document.title = page === 'home' ? 'UniCircle' : page.replace('-', ' ') + ' — UniCircle';
    closeMenu();
    // Part A - React: allow the Login route to open even when a user already has a session.
    // Part B - Usability: Create Account must always show the Signup form; duplicate-email
    // validation in AuthContext prevents creating the same account again.
    if (page === 'login') tab(location.hash.indexOf('tab=up') !== -1 ? 'up' : 'in');
    var t = parts[1] && document.getElementById(parts[1]);
    if (t) t.scrollIntoView();else window.scrollTo(0, 0);
    if (page === 'updates') drawUp();
  }

  // CSS connection: src/styles/sample.css styles the generated .glass-card, .form-field and .button elements.
  // React page owner: src/pages/Contact.jsx; page template: src/legacy/pages/contact.html.
  /* ---------- contact form ---------- */
  (function () {
    var MAIL = 'uniloop.pk@gmail.com',
      f = $('#contact-form'),
      m = $('#contact-message'),
      out = $('#contact-form-message');
    m.addEventListener('input', function () {
      $('#contact-message-character-count').textContent = m.value.length + ' / 1000';
    });
    $('#copy-mail').onclick = function () {
      var el = $('#copy-msg');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(MAIL).then(function () {
          el.textContent = 'Email address copied.';
        }, function () {
          el.textContent = 'Could not copy. The address is ' + MAIL;
        });
      } else {
        el.textContent = 'Copy this address: ' + MAIL;
      }
    };
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = $('#contact-name').value.trim(),
        em = $('#contact-email').value.trim(),
        s = $('#contact-topic').value,
        t = m.value.trim();
      if (!n || !t || !/^\S+@\S+\.\S+$/.test(em)) {
        out.style.color = '#e11d48';
        out.textContent = 'Please fill in your name, a valid email and a message.';
        return;
      }
      out.style.color = '';
      out.textContent = 'Opening your email app… If nothing opens, email us at ' + MAIL + '.';
      location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('[UniCircle] ' + s + ' - ' + n) + '&body=' + encodeURIComponent('Name: ' + n + '\nEmail: ' + em + '\nTopic: ' + s + '\n\n' + t);
      window.dispatchEvent(new Event('uniloop-form-error:contact'));
    });
  })();

  // CSS connection: src/styles/sample.css styles .content-card, .blog-cover, .display-font and .muted-text.
  // React page owner: src/pages/Blog.jsx; page template: src/legacy/pages/blog.html.
  /* ---------- BLOG: real articles that open when you click a content-card (original restored) ---------- */
  (function () {
    var ART = [{
      slug: 'exam-guides',
      tag: 'Exam prep',
      min: 3,
      image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=900&q=85',
      title: 'How to prepare for exams with past papers',
      sum: 'A simple plan to turn past papers into your best revision tool.',
      body: [['p', 'Past papers show you how questions are asked, which topics come up often, and how much you can write in the time you have. Used well, they are one of the fastest ways to improve your marks.'], ['h', 'A step-by-step plan'], ['ul', ['Start 3 to 4 weeks early and list every topic in your syllabus.', 'Study a topic first, then try its past-paper questions without looking at your notes.', 'Once a week, sit one full paper under real exam time.', 'Mark it honestly and write down every mistake and why it happened.', 'Revisit your weakest topics first, then repeat with another paper.']], ['h', 'In the last week'], ['p', 'Stop learning new material. Re-read your mistake list, do short timed questions, and sleep well. A rested mind remembers more than an extra late night.'], ['p', 'Tip: keep your mistake list in the <a href="#/notes-hub" class="underline">Notes Hub</a> and review it before every paper.']]
    }, {
      slug: 'study-tips',
      tag: 'Study tips',
      min: 3,
      image: 'https://images.unsplash.com/photo-1513258496099-48168024aec0?auto=format&fit=crop&w=900&q=85',
      title: '5 study habits for a busy semester',
      sum: 'Small habits that keep you on track when classes, assignments and exams pile up.',
      body: [['p', 'A busy semester feels easier when you rely on habits instead of motivation. These five are simple and work for most students.'], ['ul', ['<b>Plan your week on Sunday.</b> Write down classes, deadlines and study blocks so nothing surprises you.', '<b>Study in short focused blocks.</b> Try 25 minutes of work and a 5 minute break, then repeat.', '<b>Test yourself instead of re-reading.</b> Closing the book and recalling the answer builds memory far better than highlighting.', '<b>Review notes within 24 hours.</b> A quick 10 minute look the same day stops you forgetting most of the lecture.', '<b>Protect your sleep and breaks.</b> Tired students study for longer and learn less.']], ['p', 'You can try these right away with the <a href="#/study" class="underline">Study Timer</a>.']]
    }, {
      slug: 'campus-life',
      tag: 'Campus life',
      min: 2,
      image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=85',
      title: 'Getting the most out of university life',
      sum: 'Grades matter, but so do people, skills and balance.',
      body: [['p', 'University is more than lectures. The students who enjoy it most usually build good habits, good friendships and a few real skills along the way.'], ['ul', ['<b>Find a study group.</b> Explaining a topic to someone else is one of the best ways to learn it.', '<b>Talk to seniors.</b> They know which courses are heavy, which teachers explain well and where to find resources.', '<b>Join one society or event.</b> It builds confidence, teamwork and a stronger CV.', '<b>Keep your files organized.</b> Name notes by course and semester so you can find them when exams arrive.', '<b>Leave time to rest.</b> Balance keeps you consistent for the whole degree.']]]
    }, {
      slug: 'time-management',
      tag: 'Productivity',
      min: 4,
      title: 'A realistic time-management system for students',
      sum: 'Plan your week without filling every minute of it.',
      image: 'https://images.unsplash.com/photo-1491841550275-ad7854e35ca6?auto=format&fit=crop&w=900&q=85',
      body: [['p', 'A useful schedule gives your important work a place while leaving room for unexpected tasks. Start with a weekly overview, not a perfect timetable.'], ['h', 'Build your weekly plan'], ['ul', ['Write down fixed commitments such as classes, travel and work.', 'Choose the three most important academic outcomes for the week.', 'Block focused sessions for difficult subjects before smaller tasks.', 'Leave buffer time between blocks so one delay does not ruin the day.', 'Review the plan each evening and move unfinished work deliberately.']], ['h', 'Make it sustainable'], ['p', 'Use a short daily list and estimate how long each task will take. If your list regularly takes more time than you have, reduce the list rather than sacrificing sleep. The UniCircle Study Timer can help you start a focused session.']]
    }, {
      slug: 'active-recall',
      tag: 'Learning science',
      min: 4,
      title: 'Active recall: study smarter, not longer',
      sum: 'Turn your notes into questions and strengthen what you remember.',
      image: 'https://images.unsplash.com/photo-1453738773917-9c3eff1db985?auto=format&fit=crop&w=900&q=85',
      body: [['p', 'Reading a chapter again can feel productive, but it does not always show what you can remember. Active recall means trying to retrieve information from memory before checking the answer.'], ['h', 'Try this simple method'], ['ul', ['After a lecture, close your notes and write down the main ideas.', 'Turn headings into questions and answer them without looking.', 'Use flashcards for definitions, formulas and key comparisons.', 'Check your answers and correct gaps in a different colour.', 'Repeat difficult questions after a day, then after a few days.']], ['h', 'Keep questions useful'], ['p', 'Avoid making cards that are too broad. One clear question with one focused answer is easier to review. Combine recall with practice problems for subjects that require calculations or application.']]
    }, {
      slug: 'group-projects',
      tag: 'Teamwork',
      min: 3,
      title: 'How to make group projects less stressful',
      sum: 'Agree on roles, deadlines and communication before the work gets busy.',
      image: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=85',
      body: [['p', 'Group projects become difficult when expectations stay unspoken. A short kickoff meeting can prevent confusion later.'], ['h', 'Set your team up well'], ['ul', ['Read the brief together and agree on what a good submission includes.', 'Break the project into small tasks with one owner for each task.', 'Set internal deadlines a few days before the actual due date.', 'Choose one shared place for files and keep filenames consistent.', 'Schedule short check-ins focused on blockers and next steps.']], ['h', 'Handle problems early'], ['p', 'If someone is falling behind, ask what is blocking progress and agree on a realistic next step. Keep decisions in writing so the whole team has the same understanding. Share credit fairly and review the final work together.']]
    }, {
      slug: 'internship-ready',
      tag: 'Career growth',
      min: 5,
      title: 'Build an internship-ready student portfolio',
      sum: 'Show what you can do with projects, clear explanations and evidence.',
      image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=85',
      body: [['p', 'You do not need years of experience to show potential. A small portfolio of finished work can help an employer understand how you approach problems.'], ['h', 'What to include'], ['ul', ['Choose two or three projects that demonstrate different skills.', 'Explain the problem, your role, the tools you used and the result.', 'Add screenshots, a short demo or a link to the working project.', 'Keep code repositories readable with a useful README.', 'Include a concise CV and contact information.']], ['h', 'Make it easy to review'], ['p', 'Put your strongest project first and remove unfinished experiments that distract from your best work. Ask a classmate or mentor to review the portfolio and check every link before sharing it.']]
    }, {
      slug: 'digital-wellbeing',
      tag: 'Wellbeing',
      min: 3,
      title: 'Reduce digital distractions while studying',
      sum: 'Make your phone and laptop support your focus instead of interrupting it.',
      image: 'https://images.unsplash.com/photo-1493612276216-ee3925520721?auto=format&fit=crop&w=900&q=85',
      body: [['p', 'Digital tools are useful for learning, but constant notifications make it harder to stay with a difficult task. You can reduce interruptions without giving up technology.'], ['h', 'Create a focus-friendly setup'], ['ul', ['Put your phone on Do Not Disturb during study blocks.', 'Keep only the tabs and apps needed for the current task open.', 'Check messages at planned breaks instead of every few minutes.', 'Keep a quick note for unrelated thoughts so you can return to them later.', 'Take screen breaks by standing, stretching or looking away from the display.']], ['h', 'Protect your energy'], ['p', 'Take regular breaks, drink water and aim for a consistent sleep routine. If a focus method is not working, adjust the block length instead of blaming yourself.']]
    }, {
      slug: 'presentation-skills',
      tag: 'Communication',
      min: 4,
      title: 'Give a confident university presentation',
      sum: 'Prepare a clear story, practise out loud and make slides easier to follow.',
      image: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=900&q=85',
      body: [['p', 'A strong presentation is not about putting every detail on slides. It is about helping your audience understand one clear message.'], ['h', 'Plan the story'], ['ul', ['Start with the question or problem your presentation addresses.', 'Organize the middle into three or four main points.', 'Use examples or evidence to make each point understandable.', 'Keep slide text short and use readable charts or images.', 'End with a clear takeaway or recommendation.']], ['h', 'Practise for delivery'], ['p', 'Rehearse out loud and time yourself. Practise the opening and transitions until they feel familiar, but do not memorize every word. Prepare for likely questions and keep a backup copy of your slides.']]
    }];
    function body(b) {
      return b.map(function (x) {
        if (x[0] === 'h') return '<h2 class="display-font mt-8 text-2xl font-bold">' + x[1] + '</h2>';
        if (x[0] === 'ul') return '<ul class="mt-4 list-disc space-y-2 pl-6">' + x[1].map(function (i) {
          return '<li>' + i + '</li>';
        }).join('') + '</ul>';
        return '<p class="mt-4">' + x[1] + '</p>';
      }).join('');
    }
    // Part B — article images receive descriptive alt text based on each article title.
    $('#blog').innerHTML = ART.map(function (a) {
      return '<a href="#/blog/' + a.slug + '" class="content-card overflow-hidden rounded-3xl p-5"><img src="' + a.image + '" alt="Illustration for ' + a.title + '" loading="lazy" class="blog-cover"><span class="coming-soon">' + a.tag + '</span><h2 class="display-font mt-4 text-xl font-bold">' + a.title + '</h2><p class="mt-2 text-sm muted-text">' + a.sum + '</p><p class="mt-4 text-sm font-semibold" style="color:var(--blue)">Read article · ' + a.min + ' min →</p></a>';
    }).join('');
    $('#blog').insertAdjacentHTML('afterend', '<div id="blog-article" class="mt-12" style="display:none"></div>');
    function show() {
      var parts = (location.hash.replace(/^#\/?/, '') || 'home').split('/');
      if (parts[0] !== 'blog') return;
      var a = ART.filter(function (s) {
          return s.slug === parts[1];
        })[0],
        grid = $('#blog'),
        bx = $('#blog-article');
      if (a) {
        grid.style.display = 'none';
        bx.style.display = '';
        bx.innerHTML = '<a href="#/blog" class="text-sm font-semibold underline">← Back to all articles</a><article class="glass-card mt-6 rounded-3xl p-6 text-base leading-relaxed md:p-12"><img src="' + a.image + '" alt="Illustration for ' + a.title + '" class="mb-8 h-56 w-full rounded-2xl object-cover md:h-80"><span class="coming-soon">' + a.tag + '</span><h2 class="display-font mt-4 text-3xl font-extrabold md:text-4xl">' + a.title + '</h2><p class="mt-2 text-sm muted-text">' + a.min + ' min read · UniCircle Team</p>' + body(a.body) + '</article>';
      } else {
        grid.style.display = '';
        bx.style.display = 'none';
      }
    }
    window.addEventListener('uniloop-router-change', show);
    show();
  })();

  // CSS connection: src/styles/sample.css styles shared cards, buttons and form fields in the Notes Hub.
  // Status feedback uses src/styles/react-support.css (.status-message); React form lives in
  // src/pages/NotesHub.jsx.
  /* ---------- NOTES HUB: scanner (camera or upload -> filter -> PDF / Word) ---------- */
  var scans = [];
  function drawScans() {
    $('#scanner-image-list').innerHTML = scans.length ? scans.map(function (s, i) {
      return '<div class="relative"><img src="' + s.u + '" alt="Page ' + (i + 1) + '" class="w-full rounded-xl" style="border:1px solid var(--border)"><button data-rm="' + i + '" class="button gradient-background absolute right-1 top-1 px-2 py-1 text-white" aria-label="Remove page">✕</button><span class="coming-soon absolute bottom-1 left-1">' + (i + 1) + '</span></div>';
    }).join('') : '<p class="col-span-full text-sm muted-text">No pages yet. Take a photo or upload images.</p>';
  }
  function pushCanvas(c) {
    // apply filter, store at high quality
    var w = c.width,
      h = c.height,
      f = $('#scanner-filter').value,
      x = c.getContext('2d');
    if (f !== 'orig') {
      var d = x.getImageData(0, 0, w, h),
        a = d.data;
      for (var i = 0; i < a.length; i += 4) {
        var g = .3 * a[i] + .59 * a[i + 1] + .11 * a[i + 2];
        if (f === 'doc') g = Math.max(0, Math.min(255, (g - 80) * 1.7));
        if (f === 'bw') g = g > 140 ? 255 : 0;
        a[i] = a[i + 1] = a[i + 2] = g;
      }
      x.putImageData(d, 0, 0);
    }
    scans.push({
      u: c.toDataURL('image/jpeg', .95),
      w: w,
      h: h
    });
    drawScans();
  }
  function addScan(file) {
    var img = new Image(),
      url = URL.createObjectURL(file);
    img.onload = function () {
      var r = Math.min(1, 3000 / Math.max(img.width, img.height)),
        w = Math.round(img.width * r),
        h = Math.round(img.height * r);
      var c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      pushCanvas(c);
    };
    img.src = url;
  }
  $('#scanner-image-upload').addEventListener('change', function () {
    Array.prototype.forEach.call(this.files, addScan);
    this.value = '';
  });
  // Upload PDF: every page is rendered as a sharp image you can re-export as PDF or Word
  $('#scanner-pdf-upload').addEventListener('change', async function () {
    var file = this.files[0],
      m = $('#scanner-status-message');
    this.value = '';
    if (!file) return;
    if (!window.pdfjsLib) {
      m.textContent = 'PDF reader not loaded yet. Check your internet and retry.';
      return;
    }
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    try {
      var pdf = await pdfjsLib.getDocument({
          data: await file.arrayBuffer()
        }).promise,
        n = Math.min(pdf.numPages, 40);
      for (var i = 1; i <= n; i++) {
        m.textContent = 'Reading page ' + i + ' of ' + n + '…';
        var pg = await pdf.getPage(i),
          vp = pg.getViewport({
            scale: 2.5
          }),
          c = document.createElement('canvas'),
          cx = c.getContext('2d');
        c.width = vp.width;
        c.height = vp.height;
        cx.fillStyle = '#fff';
        cx.fillRect(0, 0, c.width, c.height);
        await pg.render({
          canvasContext: cx,
          viewport: vp
        }).promise;
        pushCanvas(c);
      }
      m.textContent = n + ' page(s) added' + (pdf.numPages > n ? ' (first 40 only)' : '') + '. Now downloadFile as PDF or Word.';
    } catch (e) {
      m.textContent = 'Could not read this PDF (it may be protected).';
    }
  });
  $('#scanner-image-list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-rm]');
    if (b) {
      scans.splice(+b.dataset.rm, 1);
      drawScans();
    }
  });
  $('#scanner-clear-button').onclick = function () {
    scans = [];
    drawScans();
  };
  $('#scanner-download-pdf').onclick = function () {
    if (!scans.length) {
      $('#scanner-status-message').textContent = 'Add at least one page first.';
      return;
    }
    if (!window.jspdf) {
      $('#scanner-status-message').textContent = 'PDF library not loaded yet. Check your internet and retry.';
      return;
    }
    var pdf = new jspdf.jsPDF({
      unit: 'mm',
      format: 'a4'
    });
    scans.forEach(function (s, i) {
      if (i) pdf.addPage();
      var r = Math.min(194 / s.w, 281 / s.h);
      pdf.addImage(s.u, 'JPEG', (210 - s.w * r) / 2, (297 - s.h * r) / 2, s.w * r, s.h * r);
    });
    pdf.save('uniloop-notes.pdf');
    $('#scanner-status-message').textContent = 'PDF downloaded.';
  };
  $('#scanner-download-word').onclick = function () {
    // Word-compatible document with the pages embedded
    if (!scans.length) {
      $('#scanner-status-message').textContent = 'Add at least one page first.';
      return;
    }
    var body = scans.map(function (s) {
      return '<p style="text-align:center"><img src="' + s.u + '" alt="Scanned notes page" width="600"></p>';
    }).join('<br style="page-break-before:always">');
    downloadFile(new Blob(['<html xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"></head><body>' + body + '</body></html>'], {
      type: 'application/msword'
    }), 'uniloop-notes.doc');
    $('#scanner-status-message').textContent = 'Word file downloaded.';
  };
  drawScans();


  /* saved notes — stored in MongoDB through the Express Notes API */
  var NH = [];
  function normalizeNhUrl(value) {
    var raw = String(value || '').trim();
    if (!raw) return '';
    if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw;
    try {
      var parsed = new URL(raw);
      return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname.indexOf('.') > 0 ? parsed.href : '';
    } catch (e) { return ''; }
  }
  function convertNote(item) {
    return { id: item._id, t: item.title, c: item.course || '',
      type: item.resourceType || 'offline', l: item.link || '',
      owner: item.createdBy && item.createdBy.email ? item.createdBy.email : '' };
  }
  function drawNh() {
    var currentUser = me() || { email: '', name: '' };
    var sharedNotes = readStorage('ul_shared_notes', []);
    var ownHtml = NH.map(function (n) {
      var savedUrl = normalizeNhUrl(n.l);
      var isShared = sharedNotes.some(function (item) { return item.id === n.id && item.owner === currentUser.email; });
      return '<div class="glass-card flex flex-wrap justify-between gap-3 rounded-2xl p-4"><div class="min-w-0"><span class="coming-soon">' + escapeHTML(n.c) + '</span> <span class="coming-soon">' + (n.type === 'online' || savedUrl ? 'Online' : 'Offline') + '</span><p class="mt-1 font-semibold">' + escapeHTML(n.t) + '</p>' + (savedUrl ? '<a class="mt-1 inline-block break-all text-sm underline" href="' + escapeHTML(savedUrl) + '" target="_blank" rel="noopener noreferrer">Open website ↗</a>' : '') + '</div><div class="flex shrink-0 gap-3"><button data-share="' + n.id + '" class="text-sm underline">' + (isShared ? 'Unshare' : 'Share') + '</button><button data-del="' + n.id + '" class="text-sm underline">Delete</button></div></div>';
    }).join('');
    var otherHtml = sharedNotes.filter(function (item) { return item.owner !== currentUser.email; }).map(function (item) {
      var savedUrl = normalizeNhUrl(item.l);
      return '<div class="glass-card flex justify-between gap-3 rounded-2xl p-4"><div class="min-w-0"><span class="coming-soon">' + escapeHTML(item.c) + '</span> <span class="coming-soon">Shared note</span><p class="mt-1 font-semibold">' + escapeHTML(item.t) + '</p><p class="text-xs muted-text">Shared by ' + escapeHTML(item.ownerName || 'another student') + '</p>' + (savedUrl ? '<a class="mt-1 inline-block break-all text-sm underline" href="' + escapeHTML(savedUrl) + '" target="_blank" rel="noopener noreferrer">Open website ↗</a>' : '') + '</div></div>';
    }).join('');
    $('#notes-list').innerHTML = ownHtml + otherHtml || '<p class="text-sm muted-text">Nothing saved or shared yet.</p>';
  }
  function loadNh() {
    $('#notes-list').innerHTML = '<p class="text-sm muted-text">Loading saved links...</p>';
    apiRequest('/notes').then(function (items) {
      NH = items.map(convertNote);
      drawNh();
    }).catch(function (error) {
      $('#notes-list').textContent = error.message || 'Could not load saved links.';
    });
  }
  window.addEventListener('uniloop-auth-change', loadNh);
  function toggleNhLink() {
    var online = $('#notes-type').value === 'online';
    $('#notes-link').style.display = online ? 'block' : 'none';
    $('#notes-link').required = online;
  }
  $('#notes-type').addEventListener('change', toggleNhLink);
  toggleNhLink();
  $('#notes-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var form = this;
    var type = $('#notes-type').value;
    var rawLink = $('#notes-link').value.trim();
    var link = type === 'online' ? normalizeNhUrl(rawLink) : '';
    if (type === 'online' && !link) {
      $('#notes-link').setCustomValidity('Enter a valid website address, such as https://example.com or www.example.com.');
      $('#notes-link').reportValidity();
      $('#notes-link').setCustomValidity('');
      return;
    }
    apiRequest('/notes', 'POST', {
      title: $('#notes-title').value.trim(), type: 'Note',
      course: $('#notes-course').value.trim(), resourceType: type, link: link
    }).then(function (saved) {
      NH.unshift(convertNote(saved));
      form.reset();
      window.dispatchEvent(new Event('uniloop-form-reset:notes'));
      toggleNhLink();
      drawNh();
      showApiToast(201, 'Saved link added successfully.');
    }).catch(function (error) {
      window.dispatchEvent(new Event('uniloop-form-error:notes'));
      showToast(error.message || 'Could not save this link.');
    });
  });
  $('#notes-list').addEventListener('click', function (e) {
    var shareButton = e.target.closest('[data-share]');
    if (shareButton) {
      var currentUser = me();
      var note = NH.find(function (item) { return item.id === shareButton.dataset.share; });
      var sharedNotes = readStorage('ul_shared_notes', []);
      var alreadyShared = sharedNotes.some(function (item) { return item.id === shareButton.dataset.share && item.owner === currentUser.email; });
      if (alreadyShared) {
        sharedNotes = sharedNotes.filter(function (item) { return !(item.id === shareButton.dataset.share && item.owner === currentUser.email); });
        showToast('Note is no longer shared.');
      } else if (note) {
        sharedNotes.push({ id: note.id, t: note.t, c: note.c, type: note.type, l: note.l,
          owner: currentUser.email, ownerName: currentUser.name });
        showToast('Note shared with other demo accounts in this browser.');
      }
      saveStorage('ul_shared_notes', sharedNotes);
      drawNh();
      return;
    }
    var deleteButton = e.target.closest('[data-del]');
    if (deleteButton) {
      apiRequest('/notes/' + deleteButton.dataset.del, 'DELETE').then(function () {
        NH = NH.filter(function (item) { return item.id !== deleteButton.dataset.del; });
        var shared = readStorage('ul_shared_notes', []).filter(function (item) {
          return !(item.id === deleteButton.dataset.del && item.owner === me().email);
        });
        saveStorage('ul_shared_notes', shared);
        drawNh();
        showApiToast(204, 'Saved link deleted.');
      }).catch(function (error) {
        showToast(error.message || 'Could not delete this link.');
      });
    }
  });
  loadNh();

 {/* Ayesha task end  */}

  {/* Hamna  task start  */} 
  // CSS connection: src/styles/sample.css styles the Updates page's shared cards, buttons and form controls.
  // React page owner: src/pages/Updates.jsx; page template: src/legacy/pages/updates.html.
  /* ---------- SMART UPDATES: email reminder 24h before a deadline ---------- */
  // To send real emails: create a free EmailJS account (emailjs.com), make a template using
  // {{to_email}} {{to_name}} {{title}} {{time_left}} {{deadline}}, then fill these in.
  // Emails go out while the site is open in a browser; for fully background emails use a server/cron.
  var EMAILJS = {
    service: '',
    template: '',
    key: ''
  };
  var U = [];
  function convertUpdate(item) {
    return { id: item._id, t: item.title, d: item.deadline, done: item.done ? 1 : 0, sent: item.sent ? 1 : 0 };
  }
  function loadUpdates() {
    $('#updates-list').innerHTML = '<p class="muted-text">Loading deadlines...</p>';
    apiRequest('/smart-updates').then(function (items) {
      U = items.map(convertUpdate);
      drawUp();
      checkUp();
    }).catch(function (error) {
      $('#updates-list').textContent = error.message || 'Could not load deadlines.';
    });
  }
  function leftTxt(ms) {
    if (ms <= 0) return 'Overdue';
    var h = Math.floor(ms / 36e5), m = Math.floor(ms % 36e5 / 6e4);
    return h >= 48 ? Math.floor(h / 24) + ' days' : h + 'h ' + m + 'm';
  }
  function notify(x, ms) {
    var u = me();
    if (!u) return;
    showToast('⏰ "' + x.t + '" is due in ' + leftTxt(ms) + '.');
  }
  function checkUp() {
    U.forEach(function (x) {
      var ms = new Date(x.d) - Date.now();
      if (!x.done && !x.sent && ms > 0 && ms <= 864e5) {
        x.sent = 1;
        apiRequest('/smart-updates/' + x.id, 'PUT', { sent: true }).catch(function () {});
        notify(x, ms);
      }
    });
    drawUp();
  }
  function drawUp() {
    $('#updates-list').innerHTML = U.length ? U.slice().sort(function (a, b) {
      return a.d < b.d ? -1 : 1;
    }).map(function (x) {
      var ms = new Date(x.d) - Date.now();
      return '<div class="glass-card flex justify-between gap-3 rounded-2xl p-4"><div><p class="font-semibold" style="' + (x.done ? 'text-decoration:line-through;opacity:.6' : '') + '">' + escapeHTML(x.t) + '</p><p class="text-sm" style="color:' + (ms < 864e5 && !x.done ? '#d97706' : 'var(--muted)') + '">' + new Date(x.d).toLocaleString() + ' · ' + leftTxt(ms) + (x.sent ? ' · reminder checked' : '') + '</p></div><div class="flex gap-3 text-sm"><button data-done="' + x.id + '" class="underline">Done</button><button data-del="' + x.id + '" class="underline">Delete</button></div></div>';
    }).join('') : '<p class="muted-text">No deadlines yet.</p>';
  }
  $('#updates-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var form = this;
    apiRequest('/smart-updates', 'POST', {
      title: $('#updates-title').value.trim(), deadline: $('#updates-description').value
    }).then(function (saved) {
      U.push(convertUpdate(saved));
      form.reset();
      window.dispatchEvent(new Event('uniloop-form-reset:updates'));
      drawUp();
      showApiToast(201, 'Deadline added successfully.');
    }).catch(function (error) {
      window.dispatchEvent(new Event('uniloop-form-error:updates'));
      showToast(error.message || 'Could not save this deadline.');
    });
  });
  $('#updates-list').addEventListener('click', function (e) {
    var doneButton = e.target.closest('[data-done]');
    var deleteButton = e.target.closest('[data-del]');
    if (doneButton) {
      apiRequest('/smart-updates/' + doneButton.dataset.done, 'PUT', { done: true }).then(function (saved) {
        var index = U.findIndex(function (item) { return item.id === saved._id; });
        if (index !== -1) U[index] = convertUpdate(saved);
        drawUp();
        showApiToast(200, 'Deadline updated successfully.');
      }).catch(function (error) { showToast(error.message || 'Could not update deadline.'); });
    }
    if (deleteButton) {
      apiRequest('/smart-updates/' + deleteButton.dataset.del, 'DELETE').then(function () {
        U = U.filter(function (item) { return item.id !== deleteButton.dataset.del; });
        drawUp();
        showApiToast(204, 'Deadline deleted.');
      }).catch(function (error) { showToast(error.message || 'Could not delete deadline.'); });
    }
  });
  loadUpdates();
  setInterval(function () {
    if (me()) {
      checkUp();
      if (location.hash.indexOf('#/updates') === 0) drawUp();
    }
  }, 60000);
   {/* Hamna  task end */}

  {/* Rubab task start  */}
  // CSS connection: src/styles/sample.css supplies shared .page, .form-field, .button and .printing styles.
  // React page owner: src/pages/CVBuilder.jsx; page template: src/legacy/pages/cv.html.
  /* ---------- CV BUILDER: 4 templates x 6 colors ---------- */
  (function () {
    var F = ['name', 'email', 'phone', 'edu', 'skills', 'exp', 'proj'],
      CV_FIELD_IDS = { name: 'cv-name', email: 'cv-email', phone: 'cv-phone', edu: 'cv-education', skills: 'cv-skills', exp: 'cv-experience', proj: 'cv-projects' },
      saved = readStorage('ul_cv', {}),
      cvRecordId = null,
      COL = ['#2f6bff', '#8434f4', '#059669', '#e11d48', '#d97706', '#0f172a'],
      color = saved._c || COL[0];
    // Load the latest CV from MongoDB for the logged-in student.
    apiRequest('/cvs').then(function (records) {
      if (records.length) {
        var record = records[0];
        cvRecordId = record._id;
        saved = {
          name: record.name, email: record.email, phone: record.phone,
          edu: record.education, skills: record.skills, exp: record.experience,
          proj: record.projects, _t: record.template, _c: record.color
        };
        F.forEach(function (f) { $('#' + CV_FIELD_IDS[f]).value = saved[f] || ''; });
        $('#cv-template').value = saved._t || 'classic';
        color = saved._c || COL[0];
        window.dispatchEvent(new CustomEvent('uniloop-cv-load', { detail: {
          template: saved._t || 'classic', name: saved.name || '', email: saved.email || '',
          phone: saved.phone || '', education: saved.edu || '', skills: saved.skills || '',
          experience: saved.exp || '', projects: saved.proj || ''
        }}));
        draw();
      }
    }).catch(function () { /* Keep the existing local preview available if the API is offline. */ });
    F.forEach(function (f) {
      $('#' + CV_FIELD_IDS[f]).value = saved[f] || '';
    });
    $('#cv-template').value = saved._t || 'classic';
    function L(s) {
      return s.split('\n').map(function (x) {
        return x.trim();
      }).filter(Boolean);
    }
    function ul(s) {
      var l = L(s);
      return l.length ? '<ul style="margin:0;padding-left:18px">' + l.map(function (x) {
        return '<li>' + escapeHTML(x) + '</li>';
      }).join('') + '</ul>' : '';
    }
    function sec(t, b, c) {
      return b ? '<h3 style="font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:' + c + ';border-bottom:1px solid ' + c + ';margin:16px 0 6px;padding-bottom:2px">' + t + '</h3>' + b : '';
    }
    function draw() {
      var v = {};
      F.forEach(function (f) {
        v[f] = $('#' + CV_FIELD_IDS[f]).value;
      });
      var t = $('#cv-template').value,
        c = color;
      v._t = t;
      v._c = c;
      saveStorage('ul_cv', v);
      var contact = [v.email, v.phone].filter(Boolean).map(escapeHTML).join(' · '),
        nm = escapeHTML(v.name) || 'Your Name';
      var sk = v.skills.split(',').map(function (x) {
        return x.trim();
      }).filter(Boolean);
      var chips = sk.map(function (x) {
        return '<span style="display:inline-block;border:1px solid ' + c + ';color:' + c + ';border-radius:9999px;padding:1px 10px;margin:0 6px 6px 0;font-size:13px">' + escapeHTML(x) + '</span>';
      }).join('');
      var main = sec('Education', ul(v.edu), c) + sec('Experience', ul(v.exp), c) + sec('Projects', ul(v.proj), c),
        out;
      if (t === 'band') out = '<div style="background:' + c + ';color:#fff;margin:-32px -32px 8px;padding:28px 32px"><h2 style="font-size:28px;font-weight:800;margin:0">' + nm + '</h2><p style="margin:4px 0 0;opacity:.9">' + (contact || 'email · phone') + '</p></div>' + main + sec('Skills', chips, c);else if (t === 'side') out = '<div style="display:grid;grid-template-columns:34% 1fr;gap:20px;margin:-32px"><div style="background:' + c + ';color:#fff;padding:32px 18px"><h2 style="font-size:22px;font-weight:800;margin:0">' + nm + '</h2><p style="font-size:12px;margin:8px 0 16px;word-break:break-all">' + (contact || 'email · phone') + '</p><b style="font-size:12px;letter-spacing:.08em">SKILLS</b><ul style="padding-left:16px;margin:6px 0">' + sk.map(function (x) {
        return '<li>' + escapeHTML(x) + '</li>';
      }).join('') + '</ul></div><div style="padding:32px 24px 32px 0">' + main + '</div></div>';else if (t === 'min') out = '<h2 style="font-size:30px;font-weight:300;margin:0;letter-spacing:.04em">' + nm + '</h2><p style="margin:2px 0 12px;color:#555">' + (contact || 'email · phone') + '</p>' + sec('Education', ul(v.edu), '#888') + sec('Skills', sk.map(escapeHTML).join(' · '), '#888') + sec('Experience', ul(v.exp), '#888') + sec('Projects', ul(v.proj), '#888');else out = '<div style="text-align:center;border-bottom:3px solid ' + c + ';padding-bottom:10px"><h2 style="font-size:28px;font-weight:800;margin:0;color:' + c + '">' + nm + '</h2><p style="margin:4px 0 0;color:#444">' + (contact || 'email · phone') + '</p></div>' + main + sec('Skills', chips, c);
      $('#cv-preview').innerHTML = out;
      $$('.sw').forEach(function (s) {
        s.classList.toggle('on', s.dataset.c === c);
      });
    }
    $('#cv-color-options').innerHTML = COL.map(function (c) {
      return '<button type="button" class="sw" data-c="' + c + '" style="background:' + c + '" aria-label="Color ' + c + '"></button>';
    }).join('');
    $('#cv-color-options').onclick = function (e) {
      var b = e.target.closest('.sw');
      if (b) {
        color = b.dataset.c;
        draw();
      }
    };
    $('#cv-form').addEventListener('input', draw);
    $('#cv-save-button').onclick = function () {
      var fields = {};
      F.forEach(function (f) { fields[f] = $('#' + CV_FIELD_IDS[f]).value; });
      var payload = {
        template: $('#cv-template').value, name: fields.name, email: fields.email,
        phone: fields.phone, education: fields.edu, skills: fields.skills,
        experience: fields.exp, projects: fields.proj, color: color
      };
      var request = cvRecordId
        ? apiRequest('/cvs/' + cvRecordId, 'PUT', payload)
        : apiRequest('/cvs', 'POST', payload);
      request.then(function (record) {
        cvRecordId = record._id;
        window.dispatchEvent(new Event('uniloop-cv-saved'));
        $('#cv-preview').classList.add('printing');
        window.print();
      }).catch(function (error) {
        window.dispatchEvent(new CustomEvent('uniloop-cv-error', { detail: { message: error.message || 'Could not save your CV.' } }));
        showToast(error.message || 'Could not save your CV.');
      });
    };
    window.addEventListener('afterprint', function () {
      $('#cv-preview').classList.remove('printing');
    });
    draw();
  })();

  // CSS connection: src/styles/sample.css styles shared event cards, buttons and form fields.
  // Status feedback uses src/styles/react-support.css (.status-message); React page owner:
  // src/pages/Events.jsx.

  /* ---------- EVENTS: loaded and saved with the Express events API ---------- */
  (function () {
    var ev = [], flt = 'all';
    function convertEvent(item) {
      return { id: item._id, t: item.title, d: item.date, k: item.type,
        u: item.campus || '', v: item.venue || '', m: item.map || '', link: item.link || '' };
    }
    function maps(e) {
      return isHttpUrl(e.m) ? e.m : (e.v || e.u) && e.k === 'campus' ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((e.v ? e.v + ', ' : '') + e.u) : '';
    }
    function draw() {
      $$('#event-filters button').forEach(function (b) {
        b.className = 'button px-5 py-2 ' + (b.dataset.f === flt ? 'gradient-background text-white' : 'glass-card');
      });
      var list = ev.filter(function (e) { return flt === 'all' || e.k === flt; }).sort(function (a, b) { return a.d < b.d ? -1 : 1; });
      $('#events-list').innerHTML = list.length ? list.map(function (e) {
        var mp = maps(e), onlineLink = e.k === 'online' ? e.link || '' : '';
        return '<div class="glass-card flex justify-between gap-4 rounded-2xl p-5"><div><span class="coming-soon">' + (e.k === 'online' ? 'Online' : 'Campus') + '</span><h3 class="display-font mt-2 text-lg font-bold">' + escapeHTML(e.t) + '</h3><p class="text-sm muted-text">' + escapeHTML(e.d) + (e.k === 'campus' ? ' · ' + escapeHTML(e.u) + (e.v ? ' · ' + escapeHTML(e.v) : '') : '') + '</p>' + (onlineLink ? '<a class="mt-1 inline-block text-sm font-semibold underline" href="' + escapeHTML(onlineLink) + '" target="_blank" rel="noopener noreferrer">🔗 Join online event ↗</a>' : '') + (mp ? '<a class="mt-1 inline-block text-sm font-semibold underline" href="' + escapeHTML(mp) + '" target="_blank" rel="noopener noreferrer">📍 Open in Google Maps</a>' : '') + '</div><button data-del="' + e.id + '" class="text-sm underline">Delete</button></div>';
      }).join('') : '<p class="muted-text">No events yet. Add the first one above.</p>';
    }
    function loadEvents() {
      $('#events-list').innerHTML = '<p class="muted-text">Loading events...</p>';
      apiRequest('/events').then(function (items) { ev = items.map(convertEvent); draw(); })
        .catch(function (error) { $('#events-list').textContent = error.message || 'Could not load events.'; });
    }
    function place() {
      var online = $('#event-type').value === 'online';
      ['event-campus', 'event-venue', 'event-map-link', 'event-location-button'].forEach(function (id) {
        $('#' + id).style.display = online ? 'none' : '';
      });
      $('#event-online-link').style.display = online ? '' : 'none';
      $('#event-online-link').required = online;
      if (online) $('#event-status-message').textContent = '';
    }
    function normaliseEventLink(value) {
      var link = (value || '').trim();
      if (!link) return '';
      if (!/^https?:\/\//i.test(link)) link = 'https://' + link;
      try {
        var parsed = new URL(link);
        return /^https?:$/.test(parsed.protocol) ? parsed.href : '';
      } catch (err) { return ''; }
    }
    $('#event-type').addEventListener('change', place);
    $('#event-location-button').onclick = function () {
      var m = $('#event-status-message');
      if (!navigator.geolocation) { m.textContent = 'Location is not supported on this device.'; return; }
      m.textContent = 'Getting your location…';
      navigator.geolocation.getCurrentPosition(function (p) {
        $('#event-map-link').value = 'https://www.google.com/maps?q=' + p.coords.latitude.toFixed(6) + ',' + p.coords.longitude.toFixed(6);
        $('#event-map-link').dispatchEvent(new Event('input', { bubbles: true }));
        m.textContent = 'Location added as a Google Maps link.';
      }, function () { m.textContent = 'Location permission denied. Paste a Google Maps link instead.'; });
    };
    $('#event-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var form = this;
      var online = $('#event-type').value === 'online';
      var eventLink = online ? normaliseEventLink($('#event-online-link').value) : '';
      if (online && !eventLink) {
        $('#event-status-message').textContent = 'Please enter a valid online meeting or event URL (for example, https://meet.google.com/...).';
        $('#event-online-link').focus();
        return;
      }
      apiRequest('/events', 'POST', {
        title: $('#event-title').value.trim(), date: $('#event-date').value,
        type: $('#event-type').value, campus: online ? '' : $('#event-campus').value,
        venue: online ? '' : $('#event-venue').value.trim(),
        map: online ? '' : $('#event-map-link').value.trim(), link: eventLink
      }).then(function (saved) {
        ev.push(convertEvent(saved));
        form.reset();
        window.dispatchEvent(new Event('uniloop-form-reset:events'));
        $('#event-status-message').textContent = '';
        place();
        draw();
        showApiToast(201, 'Event added successfully.');
      }).catch(function (error) {
        window.dispatchEvent(new Event('uniloop-form-error:events'));
        $('#event-status-message').textContent = error.message || 'Could not save this event.';
      });
    });
    $('#event-filters').addEventListener('click', function (e) {
      var b = e.target.closest('[data-f]');
      if (b) { flt = b.dataset.f; draw(); }
    });
    $('#events-list').addEventListener('click', function (e) {
      var b = e.target.closest('[data-del]');
      if (!b) return;
      apiRequest('/events/' + b.dataset.del, 'DELETE').then(function () {
        ev = ev.filter(function (item) { return item.id !== b.dataset.del; });
        draw();
        showApiToast(204, 'Event deleted.');
      }).catch(function (error) { showToast(error.message || 'Could not delete this event.'); });
    });
    place();
    loadEvents();
  })();

  // CSS connection: src/styles/sample.css styles the Roadmaps page typography, cards and muted text.
  // React page owner: src/pages/Roadmaps.jsx; page template: src/legacy/pages/roadmaps.html.
  /* ---------- SKILL ROADMAPS ---------- */
  (function () {
    var R = {
      web: ['🌐', 'Web Development', [['HTML & CSS', 'Build page structure and learn Flexbox and Grid layouts.'], ['JavaScript basics', 'Variables, functions, arrays, objects and the DOM.'], ['Git & GitHub', 'Track your code and publish projects.'], ['Responsive design', 'Mobile-first layouts, media queries, Tailwind or Bootstrap.'], ['A frontend framework', 'Learn React (or Vue): components, state and routing.'], ['Backend basics', 'Node.js and Express, and how to build REST APIs.'], ['Databases', 'SQL or MongoDB, and CRUD operations.'], ['Deploy & portfolio', 'Host on Netlify or Vercel and build 3 real projects.']]],
      data: ['📊', 'Data Science', [['Math & statistics', 'Probability, descriptive statistics and basic linear algebra.'], ['Python', 'Syntax, functions, files and error handling.'], ['NumPy & Pandas', 'Load, filter and reshape data.'], ['SQL & data cleaning', 'Query databases and fix messy data.'], ['Visualization', 'Matplotlib, Seaborn and simple dashboards.'], ['Machine learning basics', 'scikit-learn: regression, classification, evaluation.'], ['Real datasets', 'Practice with Kaggle datasets and competitions.'], ['Portfolio', 'Share notebooks on GitHub and explain your findings clearly.']]],
      mobile: ['📱', 'Mobile Apps', [['Programming basics', 'Learn Dart, Kotlin or JavaScript first.'], ['Choose a path', 'Flutter, React Native or native Android.'], ['UI & navigation', 'Layouts, screens and moving between them.'], ['State management', 'Keep app data organized as it changes.'], ['APIs & networking', 'Fetch and show data from the internet.'], ['Storage & Firebase', 'Save data locally and add login and cloud storage.'], ['Test & publish', 'Test on real devices, build an APK, learn the Play Store steps.'], ['Portfolio', 'Finish 2 or 3 complete apps.']]],
      ai: ['🤖', 'AI & Machine Learning', [['Python & math', 'Python, linear algebra, probability and calculus basics.'], ['ML fundamentals', 'Supervised and unsupervised learning, and how to evaluate models.'], ['scikit-learn projects', 'Predict prices, classify images or text.'], ['Deep learning', 'Neural networks with PyTorch or TensorFlow.'], ['Pick a focus', 'NLP, computer vision or recommendation systems.'], ['Pre-trained models & APIs', 'Use existing models in your own projects.'], ['Deploy a model', 'Wrap it in a simple web app or API.'], ['Keep practicing', 'Read papers and join Kaggle competitions.']]],
      cyber: ['🔐', 'Cybersecurity', [['Networking basics', 'TCP/IP, DNS, HTTP and how the internet works.'], ['Linux & command line', 'Get comfortable in a terminal.'], ['Security fundamentals', 'Encryption, authentication and the CIA triad.'], ['Web security', 'Study the OWASP Top 10 and why each flaw happens.'], ['Practice labs', 'Use legal lab platforms such as TryHackMe or Hack The Box.'], ['Core tools', 'Wireshark, Nmap and Burp Suite, used only on systems you may test.'], ['Certifications', 'Consider Security+ or similar when you are ready.'], ['CTFs & write-ups', 'Join capture-the-flag events and document what you learn.']]],
      ux: ['🎨', 'UI/UX Design', [['Design principles', 'Layout, color, typography and spacing.'], ['User research', 'Interviews, personas and user needs.'], ['Wireframing', 'Sketch flows and screens before styling.'], ['Learn Figma', 'Frames, components and auto layout.'], ['Prototype & test', 'Make clickable prototypes and test them with real users.'], ['Accessibility', 'Contrast, readable text and design systems.'], ['Case studies', 'Write up the problem, process and result.'], ['Portfolio', 'Publish 3 strong case studies.']]]
    };
    var cur = 'web';
    var MORE = {
      web: ["HTML gives a page its structure (headings, links, forms, images) and CSS styles it. Learn semantic tags, the box model, Flexbox and Grid, and practice by cloning a simple landing page. Free resources: MDN and freeCodeCamp.", "JavaScript makes pages interactive. Learn variables, loops, functions, arrays and objects, then use the DOM to react to clicks and forms. Build a to-do list or calculator. Try javascript.info or freeCodeCamp.", "Git saves versions of your code and GitHub shares it. Learn init, add, commit, branch, push and pull. Upload every project to GitHub so recruiters can see your work.", "Make sites work on phones and laptops. Start mobile-first, use relative units, media queries and Flexbox or Grid, and test with browser dev tools. Tailwind or Bootstrap can speed this up.", "Frameworks like React organize a UI into reusable components. Learn JSX, props, state, hooks and routing, then build a small app that fetches data from an API.", "The backend handles data, logins and logic. With Node.js and Express, learn routes, middleware and REST APIs that return JSON. Build a simple notes API and test it with Postman.", "Databases store your app's data. Learn tables, joins and queries in SQL (PostgreSQL or MySQL) or documents in MongoDB. Practice create, read, update and delete, then connect it to your API.", "Put your work online with Netlify, Vercel or Render. Build 3 real projects (a portfolio, a full-stack app, an API), write a clear README for each and link them from a personal portfolio site."],
      data: ["Statistics lets you read data correctly. Learn mean, median, variance, probability, distributions and hypothesis testing, plus vectors and matrices. Khan Academy is a good free start.", "Python is the main language for data work. Learn syntax, lists, dictionaries, functions, file handling and error handling. Solve small problems daily on a site like HackerRank.", "NumPy handles fast number arrays and Pandas handles tables. Learn to load CSV files, filter rows, group, merge and reshape data. Practice on a dataset you care about.", "Most real data is messy. Learn SQL SELECT, JOIN and GROUP BY, and how to fix missing values, duplicates and wrong data types before you analyze anything.", "Charts reveal patterns. Use Matplotlib and Seaborn, choose the right chart type, label your axes, and try a simple dashboard with Streamlit or Power BI.", "scikit-learn offers ready-made models. Learn train/test split, regression, classification, overfitting and metrics like accuracy and RMSE. Predicting house prices is a good first project.", "Kaggle gives free datasets and competitions. Pick a beginner dataset, clean it, build a model and compare your notebook with other people's solutions.", "Publish notebooks on GitHub with a clear question, method and result, and explain your findings in plain language. Three solid projects beat many unfinished ones."],
      mobile: ["Pick one language and learn variables, functions, classes and async code. Dart suits Flutter, Kotlin suits Android and JavaScript suits React Native.", "Flutter and React Native build for Android and iOS from one codebase, while native Android (Kotlin) gives the deepest control. Choose one and stick with it for your first apps.", "Learn how screens are built from widgets or components, how to lay them out, and how to move between screens with navigation. Recreate a screen from an app you like.", "State is the data your UI shows. Learn local state first, then a pattern such as Provider or Riverpod (Flutter) or Context or Redux (React Native).", "Apps usually load data from servers. Learn HTTP, JSON, async/await, and loading and error states. Practice with a free public API such as a weather API.", "Store data on the device with SQLite or local storage, and use Firebase for login, a cloud database and push notifications.", "Test on real phones, fix crashes, then build a release APK or AAB. Learn the Play Store listing steps and the one-time developer fee.", "Finish 2 or 3 complete apps (for example an expense tracker, a notes app and a chat app). Add screenshots and a README on GitHub."],
      ai: ["AI builds on Python plus the math behind it: vectors and matrices, probability and derivatives. You need the ideas, not heavy proofs. The 3Blue1Brown videos help a lot.", "Understand supervised learning (labeled data), unsupervised learning (clusters), overfitting, and how to evaluate models with train, validation and test splits.", "Build small projects with scikit-learn, such as predicting prices or classifying spam or images. Each one teaches data preparation, training and evaluation.", "Neural networks learn from layers of weights. Learn tensors, loss, backpropagation and optimizers with PyTorch or TensorFlow, then train a simple image classifier.", "Choose a direction: NLP (text), computer vision (images) or recommender systems. Go deep in one before exploring the others.", "You don't have to train everything yourself. Use pre-trained models from Hugging Face or APIs, and fine-tune them on your own data.", "A model only helps when people can use it. Wrap it in a Flask or FastAPI service, or a Streamlit or Gradio app, and deploy it online.", "Read papers with summaries first, join Kaggle competitions and keep building projects. Consistency matters more than speed."],
      cyber: ["Security starts with how networks work. Learn IP addresses, TCP and UDP, DNS, HTTP and HTTPS, ports and firewalls. Wireshark helps you see real traffic.", "Most security tools run on Linux. Learn files, permissions, processes, package managers and basic shell scripting. An Ubuntu virtual machine is a safe place to practice.", "Learn the CIA triad (confidentiality, integrity, availability), hashing, encryption, authentication and the principle of least privilege.", "The OWASP Top 10 lists common web flaws such as injection and broken access control. Learn how each one happens and how developers prevent it.", "Practice legally on platforms like TryHackMe, Hack The Box or OverTheWire. Start with beginner rooms and keep notes on what you learn.", "Learn Wireshark, Nmap and Burp Suite for analysis and testing. Use them only on systems you own or have written permission to test.", "Certifications like CompTIA Security+ show structured knowledge to employers. Take one when you have the basics and a study plan.", "Capture-the-flag events build skill fast. Write up each challenge you solve (the problem, your approach and the lesson) and share it on a blog or GitHub."],
      ux: ["Good design rests on hierarchy, contrast, alignment, consistent spacing and readable typography. Study apps you like and ask why they feel easy to use.", "Talk to real users. Learn interviews, surveys, personas and user journeys so you design for actual needs instead of guesses.", "Wireframes are quick, low-detail sketches of screens and flows. Draw them on paper or in Figma before you choose colors.", "Figma is the standard design tool. Learn frames, components, auto layout and styles, and recreate an existing app screen to practice.", "Link screens into a clickable prototype and watch 3 to 5 people try it. Note where they get stuck and improve the design.", "Design for everyone: enough color contrast, readable font sizes, clear labels and keyboard-friendly layouts. Build reusable design-system components.", "A case study tells the story: problem, research, process, solution and result. Employers read these to understand how you think.", "Publish your 3 best case studies on a simple portfolio site (Behance, Notion or your own). Show your process, not just the final screens."]
    };
    function draw() {
      $('#roadmap-tabs').innerHTML = Object.keys(R).map(function (k) {
        return '<button data-k="' + k + '" class="button px-4 py-2 ' + (k === cur ? 'gradient-background text-white' : 'glass-card') + '">' + R[k][0] + ' ' + R[k][1] + '</button>';
      }).join('');
      $('#roadmap-content').innerHTML = '<ol class="space-y-3">' + R[cur][2].map(function (x, i) {
        return '<li class="glass-card rounded-2xl p-4"><b>' + (i + 1) + '. ' + x[0] + '</b><br><span class="text-sm muted-text">' + x[1] + '</span><div><button data-more="' + i + '" aria-expanded="false" class="button glass-card mt-3 px-4 py-1.5">Show more</button></div><p id="roadmap-more-' + i + '" class="mt-3 hidden rounded-xl p-3 text-sm" style="background:var(--chip);color:var(--chipfg)">' + MORE[cur][i] + '</p></li>';
      }).join('') + '</ol>';
    }
    $('#roadmap-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-k]');
      if (b) {
        cur = b.dataset.k;
        draw();
      }
    });
    $('#roadmap-content').addEventListener('click', function (e) {
      // Show more / Show less
      var b = e.target.closest('[data-more]');
      if (!b) return;
      var hidden = $('#roadmap-more-' + b.dataset.more).classList.toggle('hidden');
      b.textContent = hidden ? 'Show more' : 'Show less';
      b.setAttribute('aria-expanded', !hidden);
    });
    draw();
  })();

  // CSS connection: src/styles/sample.css styles study cards, buttons and form fields.
  // Timer/planner status uses src/styles/react-support.css (.status-message); React page owner:
  // src/pages/Study.jsx.
  /* ---------- STUDY TIMER & PLANNER ---------- */
  (function () {
    function dstr(d) {
      return d.getFullYear() + '-' + padNumber(d.getMonth() + 1) + '-' + padNumber(d.getDate());
    }
    function dleft(x) {
      var q = x.split('-'),
        n = new Date();
      return Math.round((new Date(+q[0], +q[1] - 1, +q[2]) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5);
    }
    var cfg = readStorage('ul_po', {
        f: 25,
        s: 5,
        l: 15
      }),
      mode = 'f',
      left = cfg.f * 60,
      end = 0,
      run = false,
      tm = null,
      actx = null,
      ring = null;
    var pc = readStorage('ul_pc', {
      d: '',
      n: 0
    });
    if (pc.d !== dstr(new Date())) pc = {
      d: dstr(new Date()),
      n: 0
    };
    var POMODORO_DURATION_IDS = { f: 'pomodoro-focus-duration', s: 'pomodoro-short-break-duration', l: 'pomodoro-long-break-duration' };
    ['f', 's', 'l'].forEach(function (k) {
      $('#' + POMODORO_DURATION_IDS[k]).value = cfg[k];
    });
    function fmt(x) {
      return padNumber(Math.floor(x / 60)) + ':' + padNumber(x % 60);
    }
    function draw() {
      $('#pomodoro-timer').textContent = fmt(left);
      $('#pomodoro-start-button').textContent = run ? 'Pause' : 'Start';
      $('#pomodoro-session-count').textContent = 'Focus sessions completed today: ' + pc.n;
      $$('#pomodoro-modes button').forEach(function (b) {
        b.className = 'button px-4 py-2 ' + (b.dataset.m === mode ? 'gradient-background text-white' : 'glass-card');
      });
    }
    /* alarm: alternating beeps for ~10 seconds (and vibration on phones) until it ends or you press Stop */
    function stopAlarm() {
      clearInterval(ring);
      ring = null;
      $('#pomodoro-stop-button').style.display = 'none';
    }
    function alarm() {
      stopAlarm();
      var n = 0;
      $('#pomodoro-stop-button').style.display = '';
      function beep() {
        try {
          if (actx) {
            var o = actx.createOscillator(),
              g = actx.createGain();
            o.type = 'square';
            o.frequency.value = n % 2 ? 880 : 660;
            g.gain.value = .25;
            o.connect(g);
            g.connect(actx.destination);
            o.start();
            o.stop(actx.currentTime + .25);
          }
        } catch (e) {}
        if (navigator.vibrate) navigator.vibrate(200);
        if (++n >= 20) stopAlarm();
      }
      beep();
      ring = setInterval(beep, 500);
    }
    $('#pomodoro-stop-button').onclick = stopAlarm;
    function stop() {
      run = false;
      clearInterval(tm);
    }
    function setMode(m) {
      stop();
      mode = m;
      left = cfg[m] * 60;
      draw();
    }
    function tick() {
      left = Math.max(0, Math.round((end - Date.now()) / 1000));
      if (left === 0) {
        stop();
        alarm();
        showToast('⏱️ Time is up!');
        if (mode === 'f') {
          pc.n++;
          saveStorage('ul_pc', pc);
        }
        $('#pomodoro-status-message').textContent = mode === 'f' ? '⏰ Time is up! Focus session done. Take a break!' : '⏰ Time is up! Break over. Ready to focus?';
        setMode(mode === 'f' ? pc.n % 4 === 0 ? 'l' : 's' : 'f');
        return;
      }
      draw();
    }
    $('#pomodoro-start-button').onclick = function () {
      if (run) {
        left = Math.max(0, Math.round((end - Date.now()) / 1000));
        stop();
        draw();
        return;
      }
      stopAlarm();
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        actx = actx || new AC();
        if (actx.state === 'suspended') actx.resume();
      } catch (e) {} // Start click unlocks sound
      if (left <= 0) left = cfg[mode] * 60;
      end = Date.now() + left * 1000;
      run = true;
      tm = setInterval(tick, 250);
      $('#pomodoro-status-message').textContent = '';
      draw();
    };
    $('#pomodoro-reset-button').onclick = function () {
      stop();
      stopAlarm();
      left = cfg[mode] * 60;
      $('#pomodoro-status-message').textContent = '';
      draw();
    };
    $('#pomodoro-modes').addEventListener('click', function (e) {
      var b = e.target.closest('[data-m]');
      if (b) {
        stopAlarm();
        $('#pomodoro-status-message').textContent = '';
        setMode(b.dataset.m);
      }
    });
    ['f', 's', 'l'].forEach(function (k) {
      $('#' + POMODORO_DURATION_IDS[k]).addEventListener('change', function () {
        var v = Math.round(+this.value);
        if (!(v >= 1 && v <= 180)) {
          this.value = cfg[k];
          return;
        }
        cfg[k] = v;
        saveStorage('ul_po', cfg);
        if (!run && mode === k) left = v * 60;
        draw();
      });
    });
    draw();

    
    /* exam countdown */
    // CHANGED: Load exam countdown records from MongoDB instead of localStorage.
    var E = [];

    function convertExam(item) {
      return {
        id: item._id,
        t: item.examName,
        d: String(item.examDate).slice(0, 10)
      };
    }

    function drawE() {
      $('#exam-list').innerHTML = E.length ? E.slice().sort(function (a, b) {
        return a.d < b.d ? -1 : 1;
      }).map(function (x) {
        var n = dleft(x.d);
        return '<div class="flex items-center justify-between gap-3 rounded-2xl p-4" style="background:var(--chip);color:var(--chipfg)"><div><p class="font-semibold">' + escapeHTML(x.t) + '</p><p class="text-xs">' + x.d + '</p></div><div class="text-right"><p class="display-font text-xl font-extrabold">' + (n < 0 ? 'Passed' : n === 0 ? 'Today!' : n + ' d') + '</p><button data-del="' + x.id + '" class="text-xs underline" aria-label="Delete exam">Delete</button></div></div>';
      }).join('') : '<p class="text-sm muted-text">No exams added yet.</p>';
    }

    // CHANGED: Fetch only exam records from the StudyPlan collection.
    apiRequest('/study-plans').then(function (items) {
      E = items.filter(function (item) {
        return item.planType === 'exam';
      }).map(convertExam);

      drawE();
    }).catch(function (error) {
      $('#exam-list').textContent = error.message || 'Could not load exams.';
    });

    // CHANGED: Save the exam in MongoDB using the correct StudyPlan fields.
    $('#exam-form').addEventListener('submit', function (e) {
      e.preventDefault();

      var examName = $('#exam-title').value.trim();
      var examDate = $('#exam-date').value;

      apiRequest('/study-plans', 'POST', {
        planType: 'exam',
        examName: examName,
        examDate: examDate
      }).then(function (saved) {
        E.push(convertExam(saved));

        this.reset();
        window.dispatchEvent(new Event('uniloop-form-reset:exam'));

        drawE();
        showApiToast(201, 'Exam added successfully.');
      }.bind(this)).catch(function (error) {
        window.dispatchEvent(new Event('uniloop-form-error:exam'));
        showToast(error.message || 'Could not save exam.');
      });
    });

    // CHANGED: Delete the exam from MongoDB using its actual MongoDB _id.
    $('#exam-list').addEventListener('click', function (e) {
      var b = e.target.closest('[data-del]');

      if (b) {
        apiRequest('/study-plans/' + b.dataset.del, 'DELETE').then(function () {
          E = E.filter(function (x) {
            return x.id !== b.dataset.del;
          });

          drawE();
          showApiToast(204, 'Exam deleted.');
        }).catch(function (error) {
          showToast(error.message || 'Could not delete exam.');
        });
      }
    });

    drawE();

    
/* daily study schedule */
var P = [];

function convertPlan(item) {
  return {
    id: item._id,
    m: item.startTime,
    t: item.subject,
    done: item.completed ? dstr(new Date()) : ''
  };
}

function loadPlans() {
  apiRequest('/study-plans').then(function (items) {
    P = items.map(convertPlan);
    drawP();
  }).catch(function (error) {
    $('#study-plan-list').textContent = error.message || 'Could not load study plans.';
  });
}

function drawP() {
  var td = dstr(new Date());

  $('#study-plan-list').innerHTML = P.length ? P.slice().sort(function (a, b) {
    return a.m < b.m ? -1 : 1;
  }).map(function (x) {
    var on = x.done === td;

    return '<div class="flex items-center gap-3 rounded-2xl p-3" style="background:var(--chip);color:var(--chipfg)"><input type="checkbox" data-done="' + x.id + '" class="h-5 w-5" aria-label="Mark done" ' + (on ? 'checked' : '') + '><div class="flex-1" style="' + (on ? 'opacity:.55;text-decoration:line-through' : '') + '"><b>' + x.m + '</b> · ' + escapeHTML(x.t) + '</div><button data-del="' + x.id + '" class="text-xs underline" aria-label="Delete task">Delete</button></div>';
  }).join('') : '<p class="text-sm muted-text">No tasks yet. Add your daily plan.</p>';
}

$('#study-plan-form').addEventListener('submit', function (e) {
  e.preventDefault();

  apiRequest('/study-plans', 'POST', {
    planType: 'daily',
    subject: $('#study-plan-subject').value.trim(),
    startTime: $('#study-plan-time').value
  }).then(function (saved) {
    P.push(convertPlan(saved));
    $('#study-plan-form').reset();
    window.dispatchEvent(new Event('uniloop-form-reset:plan'));
    drawP();
    showApiToast(201, 'Study task added successfully.');
  }).catch(function (error) {
    window.dispatchEvent(new Event('uniloop-form-error:plan'));
    showToast(error.message || 'Could not save study task.');
  }).finally(function () {
    // Always re-enable the Daily Study Schedule button after the save request finishes.
    window.dispatchEvent(new Event('uniloop-form-error:plan'));
  });
});

$('#study-plan-list').addEventListener('click', function (e) {
  var b = e.target.closest('[data-del]');

  if (b) {
    apiRequest('/study-plans/' + b.dataset.del, 'DELETE').then(function () {
      P = P.filter(function (x) {
        return x.id !== b.dataset.del;
      });
      drawP();
      showApiToast(204, 'Study task deleted.');
    }).catch(function (error) {
      showToast(error.message || 'Could not delete study task.');
    });
  }
});

$('#study-plan-list').addEventListener('change', function (e) {
  var c = e.target.closest('[data-done]');

  if (c) {
    var plan = P.find(function (x) {
      return x.id === c.dataset.done;
    });

    if (plan) {
      apiRequest('/study-plans/' + plan.id, 'PUT', {
        completed: c.checked
      }).then(function (saved) {
        var index = P.findIndex(function (x) {
          return x.id === saved._id;
        });

        if (index !== -1) P[index] = convertPlan(saved);

        drawP();
        showApiToast(200, 'Study task updated successfully.');
      }).catch(function (error) {
        showToast(error.message || 'Could not update study task.');
      });
    }
  }
});

loadPlans();
  })();

  // Open every internal page link in a new tab, including links created later by legacy JavaScript.
  // Keep the HashRouter URL intact so React Router loads the requested route in the new tab.
  // Handle clicks on internal React Router links.
  document.addEventListener('click', function (e) {
    // Find the clicked link that starts with #/.
    var link = e.target.closest('a[href^="#/"]');
  if (!link) return;
 // These main navigation pages should open in a new tab.
  var newTabPages = [
  '#/',
  '#/features',
  '#/tools',
  '#/faq',
  '#/blog',
  '#/contact'
];
  // Set the selected main navigation links to open in a new tab.

if (newTabPages.includes(link.getAttribute('href'))) {
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
}
  });

  // Accessible show/hide controls for login, signup and confirm-password fields.
  document.addEventListener('click', function (e) {
    var toggle = e.target.closest('[data-password-toggle]');
    if (!toggle) return;
    var input = document.getElementById(toggle.dataset.passwordToggle);
    if (!input) return;
    var show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    toggle.textContent = show ? 'Hide' : 'Show';
    toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    toggle.setAttribute('aria-pressed', show ? 'true' : 'false');
  });

  // React Router notifies this script after each route change.
  window.addEventListener('uniloop-router-change', route);
  applyTheme();
  authUi();
  route();
  checkUp();
})();