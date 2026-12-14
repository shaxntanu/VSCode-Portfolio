import { rootFile, portfolioFiles, navFolders } from '@/data/navigation';
import { engineeringProjects, filterEngineeringProjects, getEngineeringEvidence, getProjectsForSkill } from '@/data/engineeringWorkbench';
import { projectCaseStudies } from '@/data/projectCaseStudies';
import { supportedThemes, requestThemeChange } from '@/data/themes';
import { supportedLanguages, type Locale } from '@/lib/i18n/locales';
import { emitPortfolioEvent } from '@/lib/portfolioEvents';
import { requestCloseSecondaryEditor, requestCommandPaletteOpen, requestPortfolioLanguage, requestPortfolioNavigation, requestRecruiterModeAction, requestSecondaryEditor, requestTerminalOpen } from '@/lib/navigation';
import { recruiterReviewPath, clampRecruiterStepIndex, moveRecruiterStepIndex, getRecruiterStepTitle } from '@/data/recruiterReview';
import { engineeringPortfolioEditorTarget } from '@/lib/editorTargets';
import { defaultBytePreferences, readBytePreferences, saveBytePreferences } from '@/lib/byte/preferences';
import { getAllSkillNames } from '@/utils/skillsMapper';
import { runDiagnostics, type DiagnosticMode } from '@/lib/health/diagnostics';
import type { Command, CommandCategory, CommandSource, CommandResult, TerminalExecutionContext } from '@/types/commands';

let notificationCallback: ((message: string, type: string) => void) | null = null;

export const setNotificationCallback = (callback: (message: string, type: string) => void) => {
  notificationCallback = callback;
};

const notify = (message: string, type: 'success' | 'info' | 'warning' | 'error' = 'success') => {
  notificationCallback?.(message, type);
};

const navigate = (path: string) => requestPortfolioNavigation(path);
const projectPath = (projectId: string) => projectCaseStudies[projectId]
  ? '/projects/' + projectId
  : '/projects#' + projectId;

const normalize = (value: string) => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().trim();
const searchStopWords = new Set(['how', 'do', 'i', 'the', 'a', 'an', 'to', 'me', 'my', 'for', 'can', 'you', 'what', 'is', 'of', 'please']);
const localeStopWords: Partial<Record<Locale, string[]>> = {
  de: ['bitte', 'ich', 'wie', 'wo', 'das', 'der', 'die', 'ein', 'eine', 'zu', 'mir', 'den'],
  es: ['por', 'favor', 'como', 'donde', 'quiero', 'puedo', 'para', 'una', 'los', 'las', 'del', 'que'],
  fr: ['svp', 'comment', 'où', 'je', 'veux', 'peux', 'pour', 'une', 'les', 'des', 'du', 'le', 'la'],
  hi: ['कृपया', 'मुझे', 'कैसे', 'क्या', 'है', 'को', 'में', 'का', 'की', 'के', 'और'],
  ja: ['を', 'が', 'の', 'に', 'へ', 'は', 'です', 'して'],
  ko: ['을', '를', '이', '가', '은', '는', '에', '해줘'],
  'zh-CN': ['请', '帮我', '怎么', '如何', '一下', '的', '吗', '呢'],
};
const localizedCategoryKeywords: Record<Locale, Partial<Record<CommandCategory, string[]>>> = {
  en: {},
  de: {
    navigation: ['öffnen', 'seite', 'bereich', 'gehe zu'], projects: ['projekte', 'projekt', 'hardware', 'embedded', 'iot', 'software', 'anzeigen', 'liste'],
    evidence: ['nachweise', 'belege', 'dokumentation', 'schaltplan', 'schaltung', 'validierung'], 'source-control': ['git', 'verlauf', 'commits', 'revision'],
    skills: ['fähigkeiten', 'kompetenzen', 'technologien'], education: ['bildung', 'studium', 'akademisch'], research: ['forschung', 'arbeit'],
    publications: ['veröffentlichungen', 'artikel', 'berichte', 'blogs'], theme: ['thema', 'darstellung', 'farbe', 'wechseln'], language: ['sprache', 'übersetzen'],
    settings: ['einstellungen', 'konfigurieren'], terminal: ['terminal', 'befehl', 'konsole'], accessibility: ['barrierefreiheit', 'tastatur'], byte: ['byte', 'begleiter', 'erklären', 'tipps'],
    help: ['hilfe', 'tastenkürzel', 'kurzbefehl'], resume: ['lebenslauf', 'cv'], contact: ['kontakt', 'email', 'erreichen'], workspace: ['explorer', 'fokus', 'arbeitsbereich'], portfolio: ['portfolio', 'inhaber'],
  },
  es: {
    navigation: ['abrir', 'página', 'sección', 'ir a'], projects: ['proyectos', 'proyecto', 'hardware', 'integrados', 'iot', 'software', 'mostrar', 'lista'],
    evidence: ['evidencias', 'pruebas', 'documentación', 'esquema', 'circuito', 'validación'], 'source-control': ['git', 'historial', 'commits', 'revisiones'],
    skills: ['habilidades', 'competencias', 'tecnologías'], education: ['educación', 'estudios', 'académico'], research: ['investigación', 'artículo'],
    publications: ['publicaciones', 'informes', 'blogs'], theme: ['tema', 'apariencia', 'color', 'cambiar'], language: ['idioma', 'traducir', 'cambiar'],
    settings: ['configuración', 'ajustes'], terminal: ['terminal', 'comando', 'consola'], accessibility: ['accesibilidad', 'teclado'], byte: ['byte', 'explicar', 'consejos'],
    help: ['ayuda', 'atajos', 'teclado'], resume: ['currículum', 'cv'], contact: ['contacto', 'correo', 'email', 'escribir'], workspace: ['explorador', 'concentración'], portfolio: ['portafolio', 'autor'],
  },
  fr: {
    navigation: ['ouvrir', 'page', 'section', 'aller à'], projects: ['projets', 'projet', 'matériel', 'embarqué', 'iot', 'logiciel', 'afficher', 'liste'],
    evidence: ['preuves', 'documentation', 'schéma', 'circuit', 'validation'], 'source-control': ['git', 'historique', 'commits', 'révisions'],
    skills: ['compétences', 'technologies'], education: ['formation', 'études', 'académique'], research: ['recherche', 'article'],
    publications: ['publications', 'rapports', 'blogs'], theme: ['thème', 'apparence', 'couleur', 'modifier'], language: ['langue', 'traduire', 'modifier'],
    settings: ['paramètres', 'configuration'], terminal: ['terminal', 'commande', 'console'], accessibility: ['accessibilité', 'clavier'], byte: ['byte', 'expliquer', 'conseils'],
    help: ['aide', 'raccourcis', 'clavier'], resume: ['cv', 'curriculum'], contact: ['contact', 'courriel', 'email', 'écrire'], workspace: ['explorateur', 'concentration'], portfolio: ['portfolio', 'auteur'],
  },
  hi: {
    navigation: ['खोलें', 'पेज', 'सेक्शन', 'पर जाएँ'], projects: ['प्रोजेक्ट', 'हार्डवेयर', 'एम्बेडेड', 'आईओटी', 'सॉफ़्टवेयर', 'दिखाएँ', 'सूची'],
    evidence: ['साक्ष्य', 'दस्तावेज़', 'सर्किट', 'स्कीमैटिक', 'सत्यापन'], 'source-control': ['गिट', 'इतिहास', 'कमिट', 'रिविज़न'],
    skills: ['कौशल', 'तकनीक', 'टेक्नोलॉजी'], education: ['शिक्षा', 'पढ़ाई', 'शैक्षणिक'], research: ['शोध', 'रिसर्च'], publications: ['प्रकाशन', 'रिपोर्ट', 'लेख'],
    theme: ['थीम', 'रंग', 'दिखावट', 'बदलें'], language: ['भाषा', 'अनुवाद', 'बदलें'], settings: ['सेटिंग', 'कॉन्फ़िगर'], terminal: ['टर्मिनल', 'कमांड', 'कंसोल'],
    accessibility: ['सुगम्यता', 'कीबोर्ड'], byte: ['बाइट', 'समझाएँ', 'टिप्स'], help: ['मदद', 'शॉर्टकट'], resume: ['रिज़्यूमे', 'सीवी'], contact: ['संपर्क', 'ईमेल', 'लिखें'],
    workspace: ['एक्सप्लोरर', 'फोकस'], portfolio: ['पोर्टफोलियो', 'लेखक'],
  },
  ja: {
    navigation: ['開く', 'ページ', 'セクション', '移動'], projects: ['プロジェクト', 'ハードウェア', '組み込み', 'iot', 'ソフトウェア', '表示', '一覧'],
    evidence: ['証拠', '資料', 'ドキュメント', '回路図', '検証'], 'source-control': ['git', '履歴', 'コミット', '変更'], skills: ['スキル', '技術'], education: ['学歴', '教育', '学習'],
    research: ['研究', '論文'], publications: ['出版物', 'レポート', '記事', 'ブログ'], theme: ['テーマ', '外観', '色', '変更'], language: ['言語', '翻訳', '変更'],
    settings: ['設定', '構成'], terminal: ['ターミナル', 'コマンド', 'コンソール'], accessibility: ['アクセシビリティ', 'キーボード'], byte: ['byte', '説明', 'ヒント'],
    help: ['ヘルプ', 'ショートカット'], resume: ['履歴書'], contact: ['連絡先', 'メール'], workspace: ['エクスプローラー', '集中'], portfolio: ['ポートフォリオ', '作者'],
  },
  ko: {
    navigation: ['열기', '페이지', '섹션', '이동'], projects: ['프로젝트', '하드웨어', '임베디드', 'iot', '소프트웨어', '표시', '목록'],
    evidence: ['증거', '문서', '회로도', '검증'], 'source-control': ['git', '기록', '커밋', '변경'], skills: ['기술', '스킬'], education: ['교육', '학업', '학력'],
    research: ['연구', '논문'], publications: ['간행물', '보고서', '블로그'], theme: ['테마', '모양', '색상', '변경'], language: ['언어', '번역', '변경'],
    settings: ['설정', '구성'], terminal: ['터미널', '명령', '콘솔'], accessibility: ['접근성', '키보드'], byte: ['byte', '설명', '팁'], help: ['도움말', '단축키'],
    resume: ['이력서'], contact: ['연락처', '이메일'], workspace: ['탐색기', '집중'], portfolio: ['포트폴리오', '작성자'],
  },
  'zh-CN': {
    navigation: ['打开', '页面', '板块', '前往'], projects: ['项目', '硬件', '嵌入式', '物联网', '软件', '显示', '列表'],
    evidence: ['证据', '文档', '电路图', '验证'], 'source-control': ['git', '历史', '提交', '版本'], skills: ['技能', '技术'], education: ['教育', '学术', '课程'],
    research: ['研究', '论文'], publications: ['出版物', '报告', '文章', '博客'], theme: ['主题', '外观', '颜色', '更改'], language: ['语言', '翻译', '更改'],
    settings: ['设置', '配置'], terminal: ['终端', '命令', '控制台'], accessibility: ['无障碍', '键盘'], byte: ['byte', '解释', '提示'], help: ['帮助', '快捷键'],
    resume: ['简历'], contact: ['联系', '邮箱'], workspace: ['资源管理器', '专注'], portfolio: ['作品集', '作者'],
  },
};
const quoteArgument = (value: string) => /\s/.test(value) ? '"' + value.replaceAll('"', '\\"') + '"' : value;
const languageNames: Record<Locale, string> = {
  en: 'English', ja: 'Japanese', de: 'German', fr: 'French', ko: 'Korean',
  'zh-CN': 'Chinese', hi: 'Hindi', es: 'Spanish',
};

const allNavigationFiles = [rootFile, ...portfolioFiles, ...navFolders.flatMap((folder) => folder.files)];
const uniqueNavigationFiles = allNavigationFiles.filter((file, index) =>
  allNavigationFiles.findIndex((candidate) => candidate.path === file.path) === index,
);
const allSkills = getAllSkillNames().sort((a, b) => a.localeCompare(b));
const evidenceCategories = Array.from(new Set(engineeringProjects.flatMap((project) => project.evidence.map((item) => item.category))));
const categoryLabels: Record<string, string> = {
  overview: 'overview', architecture: 'architecture', hardware: 'hardware', firmware: 'firmware',
  validation: 'validation', documentation: 'documentation', demo: 'demo',
};

const getProject = (query: string) => {
  const normalizedQuery = normalize(query.replace(/^['"]|['"]$/g, ''));
  if (!normalizedQuery) return undefined;
  return engineeringProjects.find(({ id }) => normalize(id) === normalizedQuery)
    ?? engineeringProjects.find(({ title }) => normalize(title) === normalizedQuery)
    ?? engineeringProjects.find(({ id, title }) => normalize(id).includes(normalizedQuery) || normalize(title).includes(normalizedQuery));
};

const listProjects = (filter = ''): string[] => {
  const results = filterEngineeringProjects(filter);
  if (results.length === 0) return ['No projects match "' + filter + '". Try projects filter hardware, embedded, software, VIGIL, or mini.'];
  return results.map((project) => project.title + ' (' + project.id + ') · ' + project.category);
};

const openProject = (query: string): CommandResult => {
  const project = getProject(query);
  if (!project) return 'Project not found: ' + query + '. Try projects list to see available IDs.';
  emitPortfolioEvent({ name: 'projectOpened', project: project.title, projectId: project.id });
  navigate(projectPath(project.id));
  return 'Opening ' + project.title + '…';
};

const evidencePath = (projectId: string, category?: string) => {
  const suffix = category ? '?category=' + encodeURIComponent(category) : '';
  return '/evidence/' + encodeURIComponent(projectId) + suffix;
};

const openEvidence = (projectQuery: string, category?: string): CommandResult => {
  const project = getProject(projectQuery);
  if (!project) return 'Project not found: ' + projectQuery + '. Try evidence list to see projects with recorded evidence.';
  const evidence = getEngineeringEvidence(project.id);
  if (category && !evidence.some((item) => item.category === normalize(category))) {
    return 'Evidence category "' + category + '" is not recorded for ' + project.title + '. Available: ' + Array.from(new Set(evidence.map((item) => item.category))).join(', ');
  }
  emitPortfolioEvent({ name: 'evidenceCategorySelected', project: project.title, projectId: project.id, category });
  navigate(evidencePath(project.id, category));
  return 'Opening recorded evidence for ' + project.title + (category ? ' · ' + category : '') + '…';
};

const changeTheme = (themeQuery?: string): CommandResult => {
  if (!themeQuery) return 'Choose a theme: ' + supportedThemes.map((theme) => theme.id).join(', ');
  const theme = supportedThemes.find((candidate) => normalize(candidate.id) === normalize(themeQuery) || normalize(candidate.name) === normalize(themeQuery));
  if (!theme) return 'Theme not found: ' + themeQuery + '. Available themes: ' + supportedThemes.map((item) => item.id).join(', ');
  requestThemeChange(theme.id);
  return 'Requesting the ' + theme.name + ' theme…';
};

const changeLanguage = (languageQuery?: string): CommandResult => {
  if (!languageQuery) return 'Choose a language: ' + supportedLanguages.map(({ locale, nativeName }) => locale + ' (' + nativeName + ')').join(', ');
  const language = supportedLanguages.find(({ locale, nativeName, code }) =>
    normalize(locale) === normalize(languageQuery) || normalize(nativeName) === normalize(languageQuery)
      || normalize(code) === normalize(languageQuery) || normalize(languageNames[locale]) === normalize(languageQuery),
  );
  if (!language) return 'Language not supported: ' + languageQuery + '. Available codes: ' + supportedLanguages.map(({ locale }) => locale).join(', ');
  requestPortfolioLanguage(language.locale);
  return 'Switching language to ' + language.nativeName + '…';
};

const changeDisplayMode = (modeQuery?: string): CommandResult => {
  if (typeof window === 'undefined') return 'Display mode changes require a browser session.';

  try {
    const currentIsLite = window.localStorage.getItem('liteMode') !== 'false';
    if (!modeQuery) return 'Display mode: ' + (currentIsLite ? 'Lite' : 'Full') + '. Use mode lite or mode full.';

    const mode = normalize(modeQuery);
    if (mode !== 'lite' && mode !== 'full') return 'Usage: mode <lite|full>.';
    const nextIsLite = mode === 'lite';
    if (nextIsLite === currentIsLite) return 'Display mode is already ' + (nextIsLite ? 'Lite' : 'Full') + '.';

    window.localStorage.setItem('liteMode', String(nextIsLite));
    if (nextIsLite) document.documentElement.setAttribute('data-lite-mode', 'true');
    else document.documentElement.removeAttribute('data-lite-mode');
    window.setTimeout(() => window.location.reload(), 300);
    return 'Switching display mode to ' + (nextIsLite ? 'Lite' : 'Full') + '…';
  } catch {
    return 'Could not save the display mode in this browser.';
  }
};

const updateByteMuted = (muted: boolean): CommandResult => {
  const current = typeof window === 'undefined' ? defaultBytePreferences : readBytePreferences();
  saveBytePreferences({ ...current, muted });
  emitPortfolioEvent({ name: 'byteMuteChanged', muted });
  return muted ? 'Byte automatic dialogue muted. Click Byte or use byte unmute to resume.' : 'Byte automatic dialogue resumed.';
};

const makeCommand = (command: Command): Command => command;

const routeCommands: Command[] = uniqueNavigationFiles.map((file) => {
  const title = file.path === '/' ? 'Open Home' : 'Open ' + file.name;
  return makeCommand({
    id: 'nav:' + file.path,
    title,
    description: file.path,
    category: 'navigation',
    keywords: [file.name.replace(/\.[^.]+$/, ''), file.path, ...file.name.split(/[._-]/)],
    action: () => { navigate(file.path); notify(title); },
  });
});

const themeCommands: Command[] = supportedThemes.map((theme) => makeCommand({
  id: 'theme:' + theme.id,
  title: 'Switch theme to ' + theme.name,
  description: theme.mode + ' color theme',
  category: 'theme',
  keywords: ['theme', 'appearance', 'color', ...theme.keywords],
  action: () => { requestThemeChange(theme.id); notify('Requesting ' + theme.name + ' theme'); },
}));

const languageCommands: Command[] = supportedLanguages.map((language) => makeCommand({
  id: 'language:' + language.locale,
  title: 'Switch language to ' + language.nativeName,
  description: 'Language: ' + language.locale,
  category: 'language',
  keywords: ['language', 'locale', 'translate', 'change language', language.locale, language.code, language.nativeName],
  localizedKeywords: { [language.locale]: ['language', 'change language', 'switch language', language.nativeName, language.locale] },
  action: () => { requestPortfolioLanguage(language.locale); notify('Switching language to ' + language.nativeName); },
}));

const projectCommands: Command[] = [
  makeCommand({
    id: 'projects:list', title: 'Projects: List all projects', description: 'Show projects available in the portfolio.',
    category: 'projects', keywords: ['projects', 'all projects', 'portfolio work', 'project list'],
    action: () => navigate('/projects'),
    terminal: {
      syntax: 'projects [list|filter <query>]', aliases: ['projects', 'project list', 'project'],
      execute: (args) => {
        if (!args.length || normalize(args[0]) === 'list') return listProjects();
        if (normalize(args[0]) !== 'filter') {
          return 'Invalid subcommand: ' + args[0] + '. Use projects list or projects filter <hardware|embedded|software|VIGIL|mini>.';
        }
        if (args.length < 2) return 'Usage: projects filter <hardware|embedded|software|VIGIL|mini>.';
        return listProjects(args.slice(1).join(' '));
      },
      suggestions: (index, args) => index === 0 ? ['list', 'filter'] : index === 1 && normalize(args[0] ?? '') === 'filter' ? ['hardware', 'embedded', 'software', 'VIGIL', 'mini'] : [],
    },
  }),
  ...[
    ['hardware', 'Projects: Show hardware projects', ['hardware', 'electronics', 'embedded hardware']],
    ['embedded', 'Projects: Show embedded systems projects', ['embedded', 'iot', 'firmware', 'microcontroller']],
    ['software', 'Projects: Show software projects', ['software', 'web apps', 'software systems']],
    ['vigil', 'Projects: Show VIGIL IoT projects', ['vigil', 'vigil iot']],
    ['mini', 'Projects: Show mini builds', ['mini builds', 'mini projects', 'minibuilds']],
  ].map(([filter, title, keywords]) => makeCommand({
    id: 'projects:filter:' + filter,
    title: String(title),
    description: 'Open the projects page filtered to ' + filter + '.',
    category: 'projects',
    keywords: ['projects', 'show', 'filter', String(filter), ...(keywords as string[])],
    action: () => navigate('/projects?filter=' + encodeURIComponent(String(filter))),
  })),
  makeCommand({
    id: 'projects:open', title: 'Projects: Open a project', description: 'Open a project card or case study by title or ID.',
    category: 'projects', keywords: ['project', 'open', 'view', 'show project'],
    action: () => navigate('/projects'),
    terminal: {
      syntax: 'project open <project>', aliases: ['project open', 'open', 'go'],
      execute: (args) => args.length ? openProject(args.join(' ')) : 'Usage: project open <project-id-or-title>.',
      suggestions: (index, args) => index === 0 ? engineeringProjects.flatMap(({ id, title }) => [id, quoteArgument(title)]) : [],
    },
  }),
];

const evidenceCommands: Command[] = [
  makeCommand({
    id: 'evidence:open', title: 'Evidence: Open Engineering Evidence Inspector', description: 'Inspect the evidence currently recorded for a project.',
    category: 'evidence', keywords: ['evidence', 'engineering evidence', 'inspector', 'project proof', 'documentation'],
    action: () => navigate('/projects'),
    terminal: {
      syntax: 'evidence [list|open|show] [project] [category]', aliases: ['evidence'],
      execute: (args) => {
        const action = normalize(args[0] ?? 'list');
        if (action === 'list') {
          const project = args[1] ? getProject(args.slice(1).join(' ')) : undefined;
          const candidates = project ? [project] : engineeringProjects;
          return candidates.flatMap((item) => item.evidence.length
            ? [item.title + ' (' + item.id + '): ' + Array.from(new Set(item.evidence.map((entry) => entry.category))).join(', ')]
            : []);
        }
        if (action === 'open' && args[1]) return openEvidence(args.slice(1).join(' '));
        if (action === 'show' && args.length >= 3) {
          const project = getProject(args[1]);
          if (!project) return 'Project not found: ' + args[1] + '.';
          return openEvidence(project.id, args.slice(2).join(' '));
        }
        return 'Usage: evidence list | evidence open <project> | evidence show <project> <category>.';
      },
      suggestions: (index, args) => {
        if (index === 0) return ['list', 'open', 'show'];
        if (index === 1 && normalize(args[0] ?? '') !== 'list') return engineeringProjects.map(({ id }) => id);
        if (index === 2 && normalize(args[0] ?? '') === 'show') {
          const project = getProject(args[1] ?? '');
          return Array.from(new Set(project?.evidence.map((item) => item.category) ?? []));
        }
        return [];
      },
    },
  }),
  ...evidenceCategories.map((category) => {
    const project = engineeringProjects.find((candidate) => candidate.evidence.some((item) => item.category === category));
    return makeCommand({
      id: 'evidence:category:' + category,
      title: 'Evidence: Show ' + categoryLabels[category] + ' evidence',
      description: project ? 'Open recorded ' + category + ' evidence for ' + project.title + '.' : 'Show recorded project evidence.',
      category: 'evidence',
      keywords: ['evidence', category, categoryLabels[category], 'project documentation', category === 'hardware' ? 'circuit diagrams schematics' : ''],
      action: () => { if (project) openEvidence(project.id, category); },
    });
  }),
];

const utilityCommands: Command[] = [
  makeCommand({
    id: 'resume:open', title: 'Resume: Open resume', description: 'Open the professional resume page.', category: 'resume',
    keywords: ['resume', 'cv', 'curriculum vitae', 'career'], shortcut: undefined,
    action: () => { navigate('/resume'); emitPortfolioEvent({ name: 'resumeOpened' }); },
    terminal: { syntax: 'resume [download]', aliases: ['resume', 'cv'], execute: (args) => {
      if (normalize(args[0] ?? '') === 'download') {
        if (typeof document !== 'undefined') {
          const anchor = document.createElement('a'); anchor.href = '/resume.pdf'; anchor.download = 'Shantanu-Maratha-Resume.pdf'; anchor.click();
        }
        return 'Downloading the resume PDF…';
      }
      navigate('/resume'); emitPortfolioEvent({ name: 'resumeOpened' }); return 'Opening resume…';
    } },
  }),
  makeCommand({
    id: 'contact:open', title: 'Contact: Open contact page', description: 'Find the listed contact methods.', category: 'contact',
    keywords: ['contact', 'email', 'developer', 'reach out', 'how do i contact the developer'],
    action: () => navigate('/contact'),
    terminal: { syntax: 'contact', aliases: ['contact', 'email'], execute: () => { navigate('/contact'); return 'Opening contact information…'; } },
  }),
  makeCommand({
    id: 'source-control:open', title: 'Source Control: Open engineering history', description: 'Browse actual commits from public project repositories.',
    category: 'source-control', keywords: ['source control', 'git history', 'commit history', 'engineering history', 'revisions'],
    action: () => { navigate('/engineering'); emitPortfolioEvent({ name: 'engineeringHistoryOpened' }); },
    terminal: { syntax: 'git history [project]', aliases: ['git history'], execute: (args) => {
      const project = args.length ? getProject(args.join(' ')) : undefined;
      if (args.length && !project) return 'Project not found: ' + args.join(' ') + '. Use projects list to view project IDs.';
      navigate('/engineering' + (project ? '?project=' + encodeURIComponent(project.id) : ''));
      emitPortfolioEvent({ name: 'engineeringHistoryOpened', project: project?.title });
      return 'Opening actual public Git history' + (project ? ' for ' + project.title : '') + '…';
    }, suggestions: (index) => index === 0 ? engineeringProjects.filter((project) => project.repositoryUrl).map(({ id }) => id) : [] },
  }),
  makeCommand({
    id: 'skills:open', title: 'Skills: Open evidence-linked skills', description: 'Select a skill to find projects where it is listed.',
    category: 'skills', keywords: ['skills', 'skill matrix', 'tech stack', 'technology', 'applied skills'],
    action: () => navigate('/skillmatrix'),
    terminal: { syntax: 'skills [list|show <skill>]', aliases: ['skills', 'skill'], execute: (args) => {
      if (!args.length || normalize(args[0]) === 'list') return allSkills;
      if (normalize(args[0]) === 'show' && args.length < 2) return 'Usage: skills show <skill-name>.';
      const query = (normalize(args[0]) === 'show' ? args.slice(1) : args).join(' ').toLocaleLowerCase();
      const skill = allSkills.find((candidate) => candidate.toLocaleLowerCase() === query)
        ?? allSkills.find((candidate) => candidate.toLocaleLowerCase().includes(query));
      if (!skill) return 'Skill not found: ' + args.join(' ') + '. Use skills list to inspect available skills.';
      const matching = getProjectsForSkill(skill);
      navigate('/skillmatrix?skill=' + encodeURIComponent(skill));
      return skill + ' is associated with ' + matching.length + ' portfolio project(s): ' + matching.map((project) => project.title).join(', ');
    }, suggestions: (index, args) => index === 0 ? ['list', 'show'] : index === 1 && normalize(args[0] ?? '') === 'show' ? allSkills.map(quoteArgument) : [] },
  }),
  makeCommand({
    id: 'education:open', title: 'Education: Open academic history', description: 'Open education.git and its academic milestones.',
    category: 'education', keywords: ['education', 'academic history', 'education.git', 'coursework', 'computer science minor'],
    action: () => navigate('/education'),
    terminal: { syntax: 'education', aliases: ['education', 'academics'], execute: () => { navigate('/education'); return 'Opening education.git…'; } },
  }),
  makeCommand({
    id: 'publications:open', title: 'Research: Open publications', description: 'Open research, technical reports, and articles.',
    category: 'publications', keywords: ['research', 'publications', 'papers', 'technical reports', 'blogs', 'articles'],
    action: () => navigate('/publications'),
    terminal: { syntax: 'research | publications', aliases: ['research', 'publications', 'papers'], execute: () => { navigate('/publications'); return 'Opening publications and research…'; } },
  }),
  makeCommand({
    id: 'theme:set', title: 'Appearance: Change theme', description: 'Switch to one of the available workspace themes.', category: 'theme',
    keywords: ['theme', 'appearance', 'color scheme', 'change theme'], action: () => navigate('/settings'),
    terminal: { syntax: 'theme [list|<theme>]', aliases: ['theme'], execute: (args) => {
      if (!args.length || normalize(args[0]) === 'list') return supportedThemes.map(({ id, name, mode }) => id + ' (' + name + ', ' + mode + ')');
      if (normalize(args[0]) === 'set' && args.length < 2) return 'Usage: theme set <theme-id>.';
      const target = normalize(args[0]) === 'set' ? args.slice(1).join(' ') : args.join(' ');
      return changeTheme(target);
    }, suggestions: (index) => index === 0 ? supportedThemes.map(({ name }) => name) : [] },
  }),
  makeCommand({
    id: 'language:set', title: 'Language: Change workspace language', description: 'Choose one of the supported portfolio languages.', category: 'language',
    keywords: ['language', 'locale', 'translate', 'change language', 'switch language'], action: () => navigate('/settings'),
    terminal: { syntax: 'language [list|<language>]', aliases: ['language', 'lang'], execute: (args) => {
      if (!args.length || normalize(args[0]) === 'list') return supportedLanguages.map(({ locale, nativeName }) => locale + ' (' + nativeName + ')');
      if (normalize(args[0]) === 'set' && args.length < 2) return 'Usage: language set <language-code-or-name>.';
      const target = normalize(args[0]) === 'set' ? args.slice(1).join(' ') : args.join(' ');
      return changeLanguage(target);
    }, suggestions: (index) => index === 0 ? supportedLanguages.map(({ locale }) => languageNames[locale]) : [] },
  }),
  makeCommand({
    id: 'mode:set', title: 'Appearance: Change display mode', description: 'Switch between Lite and Full display modes.', category: 'settings',
    keywords: ['mode', 'lite', 'full', 'display mode', 'performance mode'], action: () => navigate('/settings'),
    terminal: { syntax: 'mode [lite|full]', aliases: ['mode', 'display mode'], execute: (args) => changeDisplayMode(args.join(' ')),
      suggestions: (index) => index === 0 ? ['lite', 'full'] : [] },
  }),
  makeCommand({
    id: 'settings:open', title: 'Preferences: Open settings', description: 'Configure appearance, language, and Byte preferences.', category: 'settings',
    keywords: ['settings', 'preferences', 'configure', 'accessibility'], action: () => { navigate('/settings'); emitPortfolioEvent({ name: 'settingsOpened' }); },
    terminal: { syntax: 'settings', aliases: ['settings', 'preferences'], execute: () => { navigate('/settings'); emitPortfolioEvent({ name: 'settingsOpened' }); return 'Opening settings…'; } },
  }),
  makeCommand({
    id: 'terminal:open', title: 'Terminal: Open integrated terminal', description: 'Open the portfolio command terminal.', category: 'terminal',
    keywords: ['terminal', 'console', 'shell', 'open terminal'], shortcut: 'Ctrl+`', action: () => requestTerminalOpen(),
    terminal: { syntax: 'terminal open [command]', aliases: ['terminal open'], execute: (args) => { requestTerminalOpen(args.join(' ') || undefined); return 'Opening the integrated terminal…'; },
      suggestions: (index) => index === 0 ? ['help', 'projects list', 'evidence list', 'theme list'] : [] },
  }),
  makeCommand({
    id: 'byte:explain', title: 'Byte: Explain current section', description: 'Ask Byte for a concise explanation of this section.', category: 'byte',
    keywords: ['byte', 'explain', 'current section', 'what is this page'], action: () => emitPortfolioEvent({ name: 'byteExplainRequested' }),
    terminal: { syntax: 'byte [help|status|doctor|tips|explain|mute|unmute]', aliases: ['byte'], execute: (args, context) => {
      const action = normalize(args[0] ?? 'help');
      if (action === 'mute') return updateByteMuted(true);
      if (action === 'unmute') return updateByteMuted(false);
      if (action === 'tips') { emitPortfolioEvent({ name: 'byteTipsRequested' }); return 'Showing Byte navigation and feature tips.'; }
      if (action === 'explain') { emitPortfolioEvent({ name: 'byteExplainRequested', path: context.path }); return 'Byte will explain the current section.'; }
      return ['byte explain   Explain the current section', 'byte tips      Show navigation and feature tips', 'byte mute      Pause automatic dialogue', 'byte unmute    Resume automatic dialogue'];
    }, suggestions: (index) => index === 0 ? ['help', 'status', 'doctor', 'tips', 'explain', 'mute', 'unmute'] : [] },
  }),
  makeCommand({
    id: 'help:shortcuts', title: 'Help: Show keyboard shortcuts', description: 'Open the shortcut reference and command help.', category: 'help',
    keywords: ['help', 'shortcuts', 'keyboard shortcuts', 'how to use'], action: () => requestTerminalOpen('shortcuts'),
    terminal: { syntax: 'help [topic]', aliases: ['help', '?'], execute: (args, context) => {
      const query = normalize(args.join(' '));
      const available = allCommands.filter((command) => command.terminal && (!query || normalize(command.category).includes(query) || normalize(command.title).includes(query) || command.terminal.syntax.split(/[\s<\[|]/, 1)[0] === query));
      if (query && available.length === 0) return 'No help topic found for "' + args.join(' ') + '". Try help, help projects, help evidence, or help byte.';
      return available.map((command) => command.terminal!.syntax.padEnd(38) + ' ' + getCommandDescription(command, context.t, context.locale));
    }, suggestions: (index) => index === 0 ? Array.from(new Set(allCommands.filter((command) => command.terminal).map((command) => command.category))) : [] },
  }),
  makeCommand({
    id: 'terminal:shortcuts', title: 'Help: Show keyboard shortcuts', description: 'List the keyboard shortcuts registered by the workspace.', category: 'help',
    keywords: ['shortcuts', 'keyboard shortcuts', 'key bindings'], action: () => requestTerminalOpen('shortcuts'),
    terminal: { syntax: 'shortcuts', aliases: ['shortcuts', 'keybindings'], execute: () => [
      'Command palette: Ctrl+Shift+P (Ctrl+K also opens the quick palette)',
      'Integrated terminal: Ctrl+`',
      'Terminal completion: Tab; move through choices with Up/Down',
      'Terminal history: Up/Down when suggestions are closed',
      'Terminal cancel: Ctrl+C; clear output: Ctrl+L',
    ] },
  }),
  makeCommand({
    id: 'palette:open', title: 'Terminal: Open command palette', description: 'Search registered workspace commands.', category: 'terminal',
    keywords: ['commands', 'command palette', 'search actions', 'show commands'], action: requestCommandPaletteOpen,
  }),
  makeCommand({
    id: 'terminal:history', title: 'Terminal: Show session history', description: 'Display commands entered in this terminal session.', category: 'terminal',
    keywords: ['command history', 'history', 'recent commands'], action: () => requestTerminalOpen('history'),
    terminal: { syntax: 'history [clear]', aliases: ['history'], execute: (args, context) => {
      if (normalize(args[0] ?? '') === 'clear') return '___HISTORY_CLEAR___';
      return context.history.length ? context.history : ['No commands in this terminal session yet.'];
    } },
  }),
  makeCommand({
    id: 'terminal:clear', title: 'Terminal: Clear terminal', description: 'Clear the terminal output.', category: 'terminal', keywords: ['clear', 'clean terminal'],
    action: () => requestTerminalOpen('clear'), terminal: { syntax: 'clear', aliases: ['clear'], execute: () => '___CLEAR___' },
  }),
  makeCommand({
    id: 'workspace:toggle-sidebar', title: 'Workspace: Toggle Explorer', description: 'Show or hide the file Explorer.', category: 'workspace',
    keywords: ['sidebar', 'explorer', 'toggle explorer', 'file panel'], action: () => { window.dispatchEvent(new Event('toggleSidebar')); },
  }),
  makeCommand({
    id: 'workspace:focus', title: 'Workspace: Toggle focus mode', description: 'Toggle the portfolio focus mode.', category: 'workspace', keywords: ['focus mode', 'distraction free'],
    action: () => { window.dispatchEvent(new Event('toggleFocusMode')); },
  }),
];

const terminalCommands: Command[] = [
  makeCommand({
    id: 'terminal:open-section', title: 'Navigation: Open section', description: 'Navigate to a portfolio section by route or label.', category: 'navigation',
    keywords: ['open section', 'navigate', 'go to page'], action: () => navigate('/'),
    terminal: { syntax: 'open <section>', aliases: ['open', 'go', 'cd'], execute: (args) => {
      const input = args.join(' ');
      if (!input) return 'Usage: open <section>. Type ls to view portfolio sections.';
      const query = normalize(input.replace(/^\//, ''));
      const match = uniqueNavigationFiles.find((file) => normalize(file.path.replace(/^\//, '')) === query
        || normalize(file.name.replace(/\.[^.]+$/, '')) === query
        || normalize(file.path.split('/').filter(Boolean).pop() ?? '') === query);
      if (!match) return 'Section not found: ' + input + '. Type ls to view available sections.';
      navigate(match.path); return 'Opening ' + match.name + '…';
    }, suggestions: (index) => index === 0 ? uniqueNavigationFiles.map(({ path, name }) => path === '/' ? 'home' : quoteArgument(name.replace(/\.[^.]+$/, ''))) : [] },
  }),
  makeCommand({
    id: 'terminal:ls', title: 'Terminal: List sections', description: 'List the actual sections in the Explorer.', category: 'terminal', keywords: ['ls', 'list files', 'directories'],
    action: () => requestTerminalOpen('ls'), terminal: { syntax: 'ls', aliases: ['ls', 'dir'], execute: () => uniqueNavigationFiles.map(({ name, path }) => (path === '/' ? 'home' : name) + '  ' + path) },
  }),
  makeCommand({
    id: 'terminal:pwd', title: 'Terminal: Show current section', description: 'Print the current portfolio route.', category: 'terminal', keywords: ['pwd', 'current path'],
    action: () => requestTerminalOpen('pwd'), terminal: { syntax: 'pwd', aliases: ['pwd'], execute: (_args, context) => context.path || '/' },
  }),
  makeCommand({
    id: 'terminal:whoami', title: 'About: Identify the portfolio owner', description: 'Show identity and engineering focus recorded in the portfolio.', category: 'portfolio',
    keywords: ['whoami', 'about', 'identity', 'developer', 'profile'], action: () => navigate('/about'),
    terminal: { syntax: 'about | whoami', aliases: ['whoami', 'about'], execute: () => [
      'Shantanu Maratha', 'Electronics and Communication Engineering student with a Computer Science minor.',
      'Portfolio focus: embedded systems, IoT, firmware, hardware engineering, and software.',
    ] },
  }),
  makeCommand({
    id: 'terminal:cat', title: 'Terminal: Read portfolio notes', description: 'Read a small set of portfolio-backed text summaries.', category: 'terminal', keywords: ['cat', 'read file', 'notes'], action: () => requestTerminalOpen('help'),
    terminal: { syntax: 'cat <about.txt|skills.txt|projects.txt>', aliases: ['cat'], execute: (args) => {
      const file = normalize(args[0] ?? '');
      if (file === 'about.txt') return ['Shantanu Maratha', 'ECE student with a Computer Science minor.', 'Focus: embedded systems, IoT, hardware and software projects.'];
      if (file === 'skills.txt') return allSkills;
      if (file === 'projects.txt') return listProjects();
      return args.length ? 'Portfolio note not found: ' + args[0] + '. Available: about.txt, skills.txt, projects.txt.' : 'Usage: cat <about.txt|skills.txt|projects.txt>.';
    }, suggestions: () => ['about.txt', 'skills.txt', 'projects.txt'] },
  }),
  makeCommand({
    id: 'terminal:neofetch', title: 'Terminal: Show portfolio runtime', description: 'Show real application runtime details, without simulated PC specifications.', category: 'terminal',
    keywords: ['neofetch', 'system info', 'runtime'], action: () => requestTerminalOpen('neofetch'),
    terminal: { syntax: 'neofetch', aliases: ['neofetch'], execute: () => [
      'Portfolio workspace', 'Framework: Next.js ' + (process.env.NEXT_PUBLIC_NEXT_VERSION ?? '15'), 'Language: TypeScript',
      'Data scope: portfolio content and public project repository links.',
    ] },
  }),
  makeCommand({
    id: 'terminal:date', title: 'Terminal: Show date', description: 'Show the current browser date and time.', category: 'terminal', keywords: ['date', 'time'], action: () => requestTerminalOpen('date'),
    terminal: { syntax: 'date', aliases: ['date'], execute: () => new Date().toLocaleString() },
  }),
];

const healthCommandDefinitions: { syntax: string; mode: DiagnosticMode; titleKey: string; aliases?: string[] }[] = [
  { syntax: 'status [--simple]', mode: 'status', titleKey: 'system', aliases: ['status', 'health'] },
  { syntax: 'byte status', mode: 'byte', titleKey: 'byte', aliases: ['byte status'] },
  { syntax: 'byte doctor', mode: 'byte-doctor', titleKey: 'byteDoctor', aliases: ['byte doctor'] },
  { syntax: 'system doctor', mode: 'system-doctor', titleKey: 'doctor', aliases: ['system doctor'] },
  { syntax: 'vercel usage', mode: 'usage', titleKey: 'usage', aliases: ['vercel usage'] },
];
const healthCommands: Command[] = healthCommandDefinitions.map(({ syntax, mode, titleKey, aliases }) => ({
  id: `health:${mode}`, title: syntax, titleKey: `health.${titleKey}`, description: 'Inspect observed health without running inference.', descriptionKey: 'health.commandDescription',
  category: mode.startsWith('byte') ? 'byte' : 'terminal', keywords: ['health', 'diagnostics', 'status', 'system', 'vercel', 'usage'],
  action: () => requestTerminalOpen(syntax === 'status [--simple]' ? 'status' : syntax),
  terminal: { syntax, aliases, execute: (args, context) => {
    if (mode === 'status' && (args.length > 1 || (args.length === 1 && args[0] !== '--simple'))) return 'Usage: status [--simple]';
    if (mode !== 'status' && args.length) return `Usage: ${syntax}`;
    return runDiagnostics(mode === 'status' && args[0] === '--simple' ? 'simple' : mode, context,
      new Set(allCommands.map((command) => command.id)).size === allCommands.length);
  }, suggestions: (index) => mode === 'status' && index === 0 ? ['--simple'] : [] },
}));

const recruiterProgress = (index: number, context: TerminalExecutionContext) => ({
  current: String(clampRecruiterStepIndex(index) + 1).padStart(2, '0'),
  total: String(recruiterReviewPath.length).padStart(2, '0'),
  title: getRecruiterStepTitle(index, context.t),
});

const recruiterModeCommands: Command[] = [
  makeCommand({
    id: 'portfolio:engineering-pdf', title: 'Portfolio: Open Engineering Portfolio PDF',
    titleKey: 'commands.recruiter.openPortfolioTitle',
    description: 'Open the published print-ready Engineering Portfolio PDF.',
    descriptionKey: 'commands.recruiter.openPortfolioDescription', category: 'portfolio',
    keywords: ['portfolio', 'engineering portfolio', 'print edition', 'pdf'],
    action: () => navigate('/engineering-portfolio'),
    terminal: {
      syntax: 'portfolio', aliases: ['engineering-portfolio', 'portfolio pdf'],
      execute: () => { navigate('/engineering-portfolio'); return 'Opening engineering_portfolio.pdf…'; },
    },
  }),
  makeCommand({
    id: 'view:open-engineering-pdf-side', title: 'View: Open Engineering Portfolio to Side',
    titleKey: 'commands.recruiter.openPortfolioSideTitle',
    description: 'Open the published Engineering Portfolio PDF in a secondary editor pane.',
    descriptionKey: 'commands.recruiter.openPortfolioSideDescription', category: 'workspace',
    keywords: ['split', 'side', 'engineering portfolio', 'pdf'],
    action: () => requestSecondaryEditor(engineeringPortfolioEditorTarget),
  }),
  makeCommand({
    id: 'view:close-secondary-editor', title: 'View: Close Secondary Editor',
    titleKey: 'commands.recruiter.closeSecondaryTitle',
    description: 'Close the secondary editor and keep the current page open.',
    descriptionKey: 'commands.recruiter.closeSecondaryDescription', category: 'workspace',
    keywords: ['close', 'secondary editor', 'split', 'side pane'], visibility: 'secondary-editor-open',
    action: requestCloseSecondaryEditor,
  }),
  makeCommand({
    id: 'recruiter:start', title: 'Portfolio: Start Recruiter Mode',
    titleKey: 'commands.recruiter.startTitle',
    description: 'Start a short guided review of profile, engineering, contributions, and contact details.',
    descriptionKey: 'commands.recruiter.startDescription', category: 'portfolio',
    keywords: ['recruiter', 'recruiter mode', 'review mode', 'guided review'], visibility: 'recruiter-inactive',
    action: () => requestRecruiterModeAction('start'),
    terminal: {
      syntax: 'recruiter [status|exit]', aliases: ['recruiter'],
      execute: (args, context) => {
        const action = normalize(args[0] ?? 'start');
        if (args.length > 1 || !['start', 'status', 'exit'].includes(action)) {
          return context.t('commands.recruiter.usage', {}, 'Usage: recruiter [status|exit]');
        }
        if (action === 'status') {
          if (!context.recruiterModeActive) return context.t('commands.recruiter.inactive', {}, 'Recruiter Mode is not active. Type recruiter to start.');
          const progress = recruiterProgress(context.recruiterStepIndex ?? 0, context);
          return context.t('commands.recruiter.status', progress, 'Review {{current}} / {{total}}: {{title}}');
        }
        if (action === 'exit') {
          if (!context.recruiterModeActive) return context.t('commands.recruiter.inactive', {}, 'Recruiter Mode is not active. Type recruiter to start.');
          if (context.exitRecruiterMode) context.exitRecruiterMode();
          else requestRecruiterModeAction('exit');
          return context.t('commands.recruiter.exited', {}, 'Recruiter Mode disabled. Staying on the current section.');
        }

        if (context.startRecruiterMode) context.startRecruiterMode();
        else requestRecruiterModeAction('start');
        const steps = recruiterReviewPath.map((stop, index) =>
          `${String(index + 1).padStart(2, '0')}  ${stop.titleKey ? context.t(stop.titleKey, {}, stop.title) : stop.title}`,
        );
        return [
          context.t('commands.recruiter.enabled', {}, 'Recruiter Mode enabled.'),
          context.t('commands.recruiter.focusedPath', {}, 'Focused review path:'),
          ...steps,
          context.t('commands.recruiter.navigation', {}, 'Use next and prev to navigate. Use recruiter exit to end the review on the current section.'),
        ];
      },
      suggestions: (index, _args, context) => index === 0
        ? (context.recruiterModeActive ? ['status', 'exit'] : ['status'])
        : [],
    },
  }),
  makeCommand({
    id: 'recruiter:next', title: 'Recruiter: Next Section',
    titleKey: 'commands.recruiter.nextTitle', description: 'Move to the next stop in Recruiter Mode.',
    descriptionKey: 'commands.recruiter.nextDescription', category: 'portfolio',
    keywords: ['next', 'recruiter', 'review', 'section'], visibility: 'recruiter-active',
    action: () => requestRecruiterModeAction('next'),
    terminal: {
      syntax: 'next', aliases: ['next'],
      execute: (_args, context) => {
        if (!context.recruiterModeActive) return context.t('commands.recruiter.inactive', {}, 'Recruiter Mode is not active. Type recruiter to start.');
        const current = clampRecruiterStepIndex(context.recruiterStepIndex ?? 0);
        const next = moveRecruiterStepIndex(current, 1);
        if (next === current) return context.t('commands.recruiter.atLast', {}, 'Already at the final review stop.');
        if (context.setRecruiterStepIndex) context.setRecruiterStepIndex(next);
        else requestRecruiterModeAction('next');
        return context.t('commands.recruiter.moved', recruiterProgress(next, context), 'Now reviewing {{current}} / {{total}}: {{title}}');
      },
    },
  }),
  makeCommand({
    id: 'recruiter:prev', title: 'Recruiter: Previous Section',
    titleKey: 'commands.recruiter.prevTitle', description: 'Move to the previous stop in Recruiter Mode.',
    descriptionKey: 'commands.recruiter.prevDescription', category: 'portfolio',
    keywords: ['prev', 'previous', 'recruiter', 'review', 'section'], visibility: 'recruiter-active',
    action: () => requestRecruiterModeAction('prev'),
    terminal: {
      syntax: 'prev', aliases: ['prev'],
      execute: (_args, context) => {
        if (!context.recruiterModeActive) return context.t('commands.recruiter.inactive', {}, 'Recruiter Mode is not active. Type recruiter to start.');
        const current = clampRecruiterStepIndex(context.recruiterStepIndex ?? 0);
        const previous = moveRecruiterStepIndex(current, -1);
        if (previous === current) return context.t('commands.recruiter.atFirst', {}, 'Already at the first review stop.');
        if (context.setRecruiterStepIndex) context.setRecruiterStepIndex(previous);
        else requestRecruiterModeAction('prev');
        return context.t('commands.recruiter.moved', recruiterProgress(previous, context), 'Now reviewing {{current}} / {{total}}: {{title}}');
      },
    },
  }),
  makeCommand({
    id: 'recruiter:exit', title: 'Portfolio: Exit Recruiter Mode',
    titleKey: 'commands.recruiter.exitTitle', description: 'End the guided review and stay on the current section.',
    descriptionKey: 'commands.recruiter.exitDescription', category: 'portfolio',
    keywords: ['recruiter', 'exit', 'review mode'], visibility: 'recruiter-active',
    action: () => requestRecruiterModeAction('exit'),
  }),
];

export const allCommands: Command[] = [
  ...routeCommands,
  ...themeCommands,
  ...languageCommands,
  ...projectCommands,
  ...evidenceCommands,
  ...utilityCommands,
  ...terminalCommands,
  ...recruiterModeCommands,
  ...healthCommands,
];

const distance = (left: string, right: string) => {
  if (Math.abs(left.length - right.length) > 2) return 3;
  let prior = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let row = 1; row <= left.length; row += 1) {
    const next = [row];
    for (let column = 1; column <= right.length; column += 1) {
      next[column] = Math.min(next[column - 1] + 1, prior[column] + 1, prior[column - 1] + (left[row - 1] === right[column - 1] ? 0 : 1));
    }
    prior = next;
  }
  return prior[right.length];
};

export interface CommandSearchOptions {
  locale?: Locale;
  currentPath?: string;
  recentIds?: string[];
  t?: TerminalExecutionContext['t'];
  recruiterModeActive?: boolean;
  secondaryEditorOpen?: boolean;
}

const getSearchTokens = (query: string, locale: Locale) => {
  const normalizedQuery = normalize(query);
  if (locale === 'ja' || locale === 'ko' || locale === 'zh-CN') {
    const vocabulary = Array.from(new Set(Object.values(localizedCategoryKeywords[locale]).flatMap((terms) => terms ?? [])))
      .map(normalize)
      .filter((term) => term.length > 1 && normalizedQuery.includes(term))
      .sort((a, b) => b.length - a.length);
    if (vocabulary.length) return vocabulary;
  }
  const stopWords = new Set([...searchStopWords, ...(localeStopWords[locale] ?? []).map(normalize)]);
  return normalizedQuery.split(/\s+/).filter((token) => token && !stopWords.has(token));
};

export const searchCommands = (query: string, options: CommandSearchOptions = {}): Command[] => {
  const normalizedQuery = normalize(query);
  const tokens = getSearchTokens(query, options.locale ?? 'en');
  const recent = options.recentIds ?? [];
  const recentIndex = new Map(recent.map((id, index) => [id, index]));
  const visibleCommands = allCommands.filter((command) => {
    if (command.visibility === 'recruiter-active') return options.recruiterModeActive === true;
    if (command.visibility === 'recruiter-inactive') return options.recruiterModeActive !== true;
    if (command.visibility === 'secondary-editor-open') return options.secondaryEditorOpen === true;
    return true;
  });
  const scored = visibleCommands.map((command) => {
    const localized = options.locale ? command.localizedKeywords?.[options.locale] ?? [] : [];
    const semantic = options.locale ? localizedCategoryKeywords[options.locale][command.category] ?? [] : [];
    const translatedTitle = options.t ? getCommandTitle(command, options.t) : '';
    const haystack = normalize([
      command.title, translatedTitle, command.description ?? '', command.category, ...(command.keywords ?? []), ...(command.aliases ?? []),
      command.terminal?.syntax ?? '', ...(command.terminal?.aliases ?? []), ...localized, ...semantic,
    ].join(' '));
    let score = 0;
    if (!normalizedQuery) score = 1;
    else if (tokens.length === 0) score = 0;
    else if (haystack.includes(normalizedQuery)) score += 30;
    const words = haystack.split(/[^\p{L}\p{N}+#.]+/u).filter(Boolean);
    for (const token of tokens) {
      if (words.some((word) => word === token)) score += 12;
      else if (words.some((word) => word.startsWith(token))) score += 8;
      else if (haystack.includes(token)) score += 5;
      else if (token.length >= 4 && words.some((word) => distance(token, word) <= 1)) score += 2;
      else if (token.length >= 6 && words.some((word) => distance(token, word) <= 2)) score += 1;
      else return { command, score: 0 };
    }
    if (options.currentPath && command.id === 'nav:' + options.currentPath) score += 3;
    const recentAt = recentIndex.get(command.id);
    if (recentAt !== undefined) score += Math.max(0, 6 - recentAt);
    return { command, score };
  }).filter(({ score }) => score > 0);

  return scored.sort((a, b) => b.score - a.score || a.command.title.localeCompare(b.command.title)).map(({ command }) => command);
};

export const getCommandsByCategory = (category: CommandCategory): Command[] => allCommands.filter((command) => command.category === category);

export const readRecentCommandIds = (): string[] => {
  if (typeof window === 'undefined') return [];
  try {
    const value: unknown = JSON.parse(localStorage.getItem('portfolio-recent-commands') ?? '[]');
    return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string').slice(0, 12) : [];
  } catch {
    return [];
  }
};

export const recordCommandUsage = (id: string) => {
  if (typeof window === 'undefined') return;
  const recent = [id, ...readRecentCommandIds().filter((entry) => entry !== id)].slice(0, 12);
  try { localStorage.setItem('portfolio-recent-commands', JSON.stringify(recent)); } catch { /* recent ranking is optional */ }
};

export const executeRegisteredCommand = async (id: string, source: CommandSource = 'byte') => {
  const command = allCommands.find((entry) => entry.id === id);
  if (!command) return false;
  await command.action();
  recordCommandUsage(id);
  emitPortfolioEvent({ name: 'commandExecuted', commandId: id, source });
  return true;
};

const tokenize = (input: string) => input.match(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\S+/g)?.map((token) => {
  if ((token.startsWith('"') && token.endsWith('"')) || (token.startsWith("'") && token.endsWith("'"))) {
    return token.slice(1, -1).replace(/\\([\\"'])/g, '$1');
  }
  return token;
}) ?? [];

const terminalAliases = (command: Command) => command.terminal ? [
  ...new Set([command.terminal.syntax.split(/[\s<\[|]/, 1)[0], ...(command.terminal.aliases ?? [])]),
] : [];

export const executeCommand = async (input: string, context: TerminalExecutionContext): Promise<CommandResult> => {
  const tokens = tokenize(input.trim());
  if (!tokens.length) return '';
  const normalizedTokens = tokens.map(normalize);
  const match = allCommands.flatMap((command) => terminalAliases(command).map((alias) => ({ command, alias, parts: tokenize(alias).map(normalize) })))
    .filter(({ parts }) => parts.length <= normalizedTokens.length && parts.every((part, index) => normalizedTokens[index] === part))
    .sort((a, b) => b.parts.length - a.parts.length)[0];
  if (!match?.command.terminal) {
    const unknown = tokens[0];
    const candidates = allCommands.filter((command) => command.terminal).map((command) => ({ command, score: Math.min(...terminalAliases(command).map((alias) => distance(normalize(unknown), normalize(alias.split(' ')[0])))) }))
      .filter(({ score }) => score <= 2).sort((a, b) => a.score - b.score).slice(0, 3).map(({ command }) => command.terminal!.syntax);
    return ['Command not recognized: ' + unknown, ...(candidates.length ? ['Did you mean:', ...candidates.map((candidate) => '  ' + candidate)] : []), "Type 'help' to view available commands."];
  }
  const args = tokens.slice(match.parts.length);
  try {
    const result = await match.command.terminal.execute(args, context);
    recordCommandUsage(match.command.id);
    emitPortfolioEvent({ name: 'terminalCommandExecuted', commandId: match.command.id, source: context.source, input });
    emitPortfolioEvent({ name: 'commandExecuted', commandId: match.command.id, source: context.source });
    return result;
  } catch (error) {
    return 'Command failed: ' + (error instanceof Error ? error.message : 'unexpected execution error');
  }
};

export const getTerminalSuggestions = (input: string, context: TerminalExecutionContext): string[] => {
  const trimmed = input;
  const tokens = tokenize(trimmed);
  const hasTrailingSpace = /\s$/.test(trimmed);
  if (!trimmed.trim()) return Array.from(new Set(allCommands.flatMap((command) => terminalAliases(command).slice(0, 1)).filter(Boolean))).slice(0, 8);
  if (tokens.length === 1 && !hasTrailingSpace) {
    const prefix = normalize(tokens[0]);
    const expanded = allCommands.flatMap((command) => terminalAliases(command).filter((alias) => normalize(alias).startsWith(prefix)));
    const exact = allCommands.find((command) => terminalAliases(command).some((alias) => normalize(alias) === prefix));
    if (exact?.terminal?.suggestions) expanded.push(...exact.terminal.suggestions(0, [], context).map((argument) => `${tokens[0]} ${argument}`));
    return Array.from(new Set(expanded))
      .filter((candidate) => normalize(candidate).startsWith(prefix)).slice(0, 8);
  }
  const normalized = tokens.map(normalize);
  const match = allCommands.flatMap((command) => terminalAliases(command).map((alias) => ({ command, parts: tokenize(alias).map(normalize) })))
    .filter(({ parts }) => parts.length <= normalized.length && parts.every((part, index) => normalized[index] === part))
    .sort((a, b) => b.parts.length - a.parts.length)[0];
  if (!match?.command.terminal?.suggestions) return [];
  const completedParts = match.parts.length;
  const argumentTokens = tokens.slice(completedParts);
  let argumentIndex = hasTrailingSpace ? argumentTokens.length : Math.max(0, argumentTokens.length - 1);
  let prefix = hasTrailingSpace ? '' : argumentTokens[argumentTokens.length - 1] ?? '';
  if (!hasTrailingSpace && prefix) {
    const priorSuggestions = match.command.terminal.suggestions(argumentTokens.length - 1, argumentTokens.slice(0, -1), context);
    if (priorSuggestions.some((candidate) => normalize(candidate) === normalize(prefix))) {
      argumentIndex = argumentTokens.length;
      prefix = '';
    }
  }
  const suggestions = match.command.terminal.suggestions(argumentIndex, argumentTokens, context);
  return suggestions.filter((candidate) => normalize(candidate).startsWith(normalize(prefix))).slice(0, 8).map((candidate) => {
    const baseTokens = tokens.slice(0, completedParts + argumentIndex);
    return [...baseTokens, candidate].join(' ');
  });
};

export const getCommandTitle = (command: Command, translate: TerminalExecutionContext['t']) => command.titleKey
  ? translate(command.titleKey, command.titleValues, command.title)
  : (() => {
      const staticTitleKeys: Record<string, string> = {
        'projects:list': 'commands.projectList',
        'projects:open': 'commands.projectOpen',
        'evidence:open': 'commands.evidenceOpen',
        'resume:open': 'commands.resume',
        'contact:open': 'commands.contact',
        'source-control:open': 'commands.sourceHistory',
        'skills:open': 'commands.skills',
        'education:open': 'commands.education',
        'publications:open': 'commands.publications',
        'theme:set': 'commands.themeChange',
        'language:set': 'commands.languageChange',
        'settings:open': 'commands.settings',
        'terminal:open': 'commands.terminalOpen',
        'byte:explain': 'commands.byteExplain',
        'help:shortcuts': 'commands.shortcuts',
        'terminal:shortcuts': 'commands.shortcuts',
        'palette:open': 'commands.paletteOpen',
        'terminal:history': 'commands.history',
        'terminal:clear': 'commands.clear',
        'workspace:toggle-sidebar': 'commands.toggleExplorer',
        'workspace:focus': 'commands.focusMode',
        'terminal:open-section': 'commands.openSection',
        'terminal:ls': 'commands.listSections',
        'terminal:pwd': 'commands.currentSection',
        'terminal:whoami': 'commands.whoami',
        'terminal:cat': 'commands.notes',
        'terminal:neofetch': 'commands.runtime',
        'terminal:date': 'commands.date',
      };
      const routeTitleKeys: Record<string, string> = {
        '/': 'home', '/about': 'about', '/projects': 'projects', '/minibuilds': 'minibuilds',
        '/github': 'github', '/experience': 'experience', '/certificates': 'certificates',
        '/publications': 'publications', '/journal': 'journal', '/journal/library': 'library',
        '/contact': 'contact', '/resume': 'resume', '/techstack': 'techstack',
        '/skillmatrix': 'skillmatrix', '/coursework': 'coursework', '/workstation.wcfg': 'workstation',
        '/education': 'education', '/leetcode': 'leetcode', '/keysprint': 'keysprint',
        '/circuits': 'circuits', '/creativelab': 'creativelab', '/settings': 'settings',
      };

      if (command.id.startsWith('nav:')) {
        const path = command.id.slice(4);
        const routeKey = routeTitleKeys[path];
        const section = path === '/engineering'
          ? translate('commands.engineeringHistory', {}, 'Engineering history')
          : routeKey
            ? translate(`meta.title.${routeKey}`, {}, command.title.replace(/^Open\s+/, ''))
            : command.title.replace(/^Open\s+/, '');
        return translate('commands.openSection', { section }, command.title);
      }

      if (command.id.startsWith('theme:') && command.id !== 'theme:set') {
        const theme = supportedThemes.find((candidate) => command.id === `theme:${candidate.id}`);
        return translate('commands.themeSwitch', { theme: theme?.name ?? command.title }, command.title);
      }
      if (command.id.startsWith('language:') && command.id !== 'language:set') {
        const language = supportedLanguages.find((candidate) => command.id === `language:${candidate.locale}`);
        return translate('commands.languageSwitch', { language: language?.nativeName ?? command.title }, command.title);
      }
      if (command.id.startsWith('projects:filter:')) {
        const key = `commands.projectFilter.${command.id.slice('projects:filter:'.length)}`;
        return translate(key, {}, command.title);
      }
      if (command.id.startsWith('evidence:category:')) {
        return translate('commands.evidenceCategory', { category: command.id.slice('evidence:category:'.length) }, command.title);
      }

      const key = staticTitleKeys[command.id];
      return key ? translate(key, {}, command.title) : command.title;
    })();

export const getCommandCategoryLabel = (category: CommandCategory, translate: TerminalExecutionContext['t']) =>
  translate(`commands.category.${category}`, {}, category);

export const getCommandDescription = (
  command: Command,
  translate: TerminalExecutionContext['t'],
  locale: Locale,
) => command.descriptionKey ? translate(command.descriptionKey, {}, command.description) : locale === 'en'
  ? command.description ?? ''
  : translate('commands.description.generic', {
      category: getCommandCategoryLabel(command.category, translate),
    }, command.description ?? '');

export const availableEvidenceCategories = evidenceCategories;
export const availableLocaleCodes = supportedLanguages.map(({ locale }) => locale as Locale);
