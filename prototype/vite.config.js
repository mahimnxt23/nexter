// Home files use their own ending and type: download managers such as IDM grab .bin and similar files before the page gets them
const homes = (s) => { s.middlewares.use((q, r, next) => { if (/\.home(\?|$)/.test(q.url)) r.setHeader('Content-Type', 'application/x-nexter-home'); next(); }); };
export default { plugins: [{ name: 'home-type', configureServer: homes, configurePreviewServer: homes }], server: { watch: { ignored: ['**/_work/**'] } }, optimizeDeps: { entries: ['index.html'] } };
