// Tailwind CSS — səhifələrdə istifadə olunan class-lar build zamanı assets/tailwind.css-ə yığılır
module.exports = {
    content: {
        relative: true,
        files: ['../*.html', '../lessons/*.html', '../assets/*.js', './lessons/*.html', './pages/*.html'],
    },
    theme: { extend: {} },
    plugins: [],
};
