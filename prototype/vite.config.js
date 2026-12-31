// Home files use their own ending and type: download managers such as IDM grab .bin and similar files before the page gets them
const homes = (s) => { s.middlewares.use((q, r, next) => { if (/\.home(\?|$)/.test(q.url)) r.setHeader('Content-Type', 'application/x-nexter-home'); next(); }); };
// Hosts answer an unknown address with 404.html: it is the first page, so a wrong link still leads somewhere
const lost = { name: 'lost', apply: 'build', generateBundle: { order: 'post', handler(_, b) { this.emitFile({ type: 'asset', fileName: '404.html', source: b['index.html'].source }); } } };
export default { plugins: [lost, { name: 'home-type', configureServer: homes, configurePreviewServer: homes }], server: { watch: { ignored: ['**/_work/**'] } }, optimizeDeps: { entries: ['index.html'] } };
