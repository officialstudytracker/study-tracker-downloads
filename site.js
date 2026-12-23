'use strict';
const screens = [
  ['Home', 'See the topics that fit your time today. Tick each one as you finish it.'],
  ['Checklist', 'Import a text-based syllabus PDF for each subject, then edit your checklist.'],
  ['Revision', 'Every week, review older topics and find missed reading in a separate list.'],
  ['Practice', 'Practise questions matched to your topics or add past papers by subject.'],
  ['Progress', 'Track reading, reviews, practice results and study time.']
];
const get = id => document.getElementById(id);
const tabs = document.querySelectorAll('.tabs button');
tabs.forEach((tab, i) => tab.addEventListener('click', () => {
  tabs.forEach(t => t.setAttribute('aria-pressed', String(t === tab)));
  get('screen').src = screens[i][0] + '.png';
  get('screen').alt = tab.textContent + ' screen in Study Tracker';
  get('detail').textContent = screens[i][1];
}));
function link(id, href) {
  get(id).href = href;
  get(id).hidden = false;
}
async function showRelease() {
  const match = /^([a-z0-9-]+)\.github\.io$/i.exec(location.hostname);
  if (!match) {
    get('notes').textContent = 'Local preview. Downloads will appear here when the first version is published on GitHub Pages.';
    get('download').querySelector('span').textContent = 'Release status';
    return;
  }
  const repo = match[1] + '/study-tracker-downloads';
  const base = 'https://github.com/' + repo;
  link('all', base + '/releases');
  link('report', base + '/issues/new?body=' + encodeURIComponent('Describe the problem and your Android version. Please leave out email addresses, passwords and private study data.'));
  link('download', base + '/releases/latest');
  try {
    const response = await fetch('https://api.github.com/repos/' + repo + '/releases/latest', {cache:'no-store', signal:AbortSignal.timeout(7000)});
    if (response.status === 404) {
      get('notes').textContent = 'The first public APK has not been published yet.';
      get('download').querySelector('span').textContent = 'Check releases';
      return;
    }
    if (!response.ok) throw Error();
    const data = await response.json();
    const apk = data.assets.find(asset => asset.name === 'Study-Tracker.apk');
    if (!apk || !/^v\d+\.\d+\.\d+$/.test(data.tag_name)) throw Error();
    const files = base + '/releases/download/' + data.tag_name + '/';
    link('download', files + 'Study-Tracker.apk');
    if (data.assets.some(a => a.name === 'Study-Tracker-Campus.apk')) {
      get('download').querySelector('span').textContent = 'Student APK';
      const campus = document.createElement('a');
      campus.className = 'primary';
      campus.href = files + 'Study-Tracker-Campus.apk';
      campus.textContent = 'Campus APK';
      campus.setAttribute('aria-label', 'Download Campus for teachers and management');
      get('download').after(campus);
      const note = document.createElement('p');
      note.className = 'meta';
      note.textContent = 'Campus is for teachers and institution managers. Pilot checkout uses Razorpay test mode only.';
      get('meta').after(note);
    }
    get('meta').textContent = ['Free', data.tag_name, (apk.size / 1048576).toFixed(1) + ' MB', 'Android 7.0+'].join('  ·  ');
    get('version').textContent = 'Study Tracker ' + data.tag_name;
    get('notes').textContent = data.body || 'See the release history for details.';
    if (data.assets.some(a => a.name === 'SHA256SUMS.txt')) link('verify',files + 'SHA256SUMS.txt');
  } catch {
    link('download', base + '/releases/latest/download/Study-Tracker.apk');
    get('notes').textContent = 'Live release details are unavailable. Open the release history to check the latest version.';
  }
}
showRelease();
