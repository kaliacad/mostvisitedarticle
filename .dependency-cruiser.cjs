/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
    forbidden: [
        {
            name: 'feature-stays-in-feature',
            comment: 'A feature uses only its own code and features/shared/. A piece two features need moves to features/shared/.',
            severity: 'error',
            from: { path: '^src/features/([^/]+)/' },
            to: { path: '^src/features/', pathNot: ['^src/features/$1/', '^src/features/shared/'] },
        },
        {
            name: 'shared-and-utils-stand-alone',
            comment: 'src/shared/ and src/utils/ serve the whole app, so they import nothing from it outside their own folder.',
            severity: 'error',
            from: { path: '^src/(shared|utils)/' },
            to: { path: '^src/', pathNot: '^src/$1/' },
        },
        {
            name: 'no-index-files',
            comment: 'Import from the file itself: no index.js or barrel files.',
            severity: 'error',
            from: {},
            to: { path: '/index\\.jsx?$', pathNot: 'node_modules/' },
        },
    ],
    options: {
        doNotFollow: { path: 'node_modules' },
    },
};
