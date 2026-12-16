const config = {
  plugins: {
    // Turbopack already minifies the combined CSS. A second pass in Tailwind
    // misreads the custom highlights used by Yogurt's optical captions.
    "@tailwindcss/postcss": { optimize: false },
  },
};

export default config;
