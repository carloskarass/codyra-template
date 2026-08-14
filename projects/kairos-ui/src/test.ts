declare const require: any;

// Minimal test entry for the library. Only attempt to load specs when the
// test environment provides webpack's require.context; otherwise skip.
if (typeof require === 'function' && typeof require.context === 'function') {
	const context = require.context('./', true, /\.spec\.ts$/);
	context.keys().map(context);
}
