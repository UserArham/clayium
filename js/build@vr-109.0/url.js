/* URL RESOLUTION */

function resolveURL(input) {
    const value = input.trim();

    if (!value) return null;

    if (/^https?:\/\//i.test(value)) {
        return validWebURL(value);
    }

    if (
        !value.includes(" ") &&
        /^(localhost|[\w-]+(?:\.[\w-]+)+)(:\d+)?(?:\/.*)?$/i.test(value)
    ) {
        return "https://" + value;
    }

    return (ENGINES[settings.engine] || ENGINES.Google)
        + encodeURIComponent(value);
}
