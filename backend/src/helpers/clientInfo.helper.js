/**
 * Extrae información del sistema operativo, navegador/cliente HTTP, tipo de dispositivo,
 * idioma y origen a partir de los headers de la petición entrante.
 */
export function getClientSystemInfo(req) {
    const headers = req?.headers || {};
    const ua = String(headers["user-agent"] || "").trim();
    const chPlatform = headers["sec-ch-ua-platform"]?.replace(/"/g, "").trim() || null;
    const chMobile = headers["sec-ch-ua-mobile"]?.trim();

    const os = detectOS(ua, chPlatform);
    const browser = detectBrowserOrClient(ua);
    const deviceType = detectDeviceType(ua, chMobile);
    const language = headers["accept-language"]?.split(",")[0]?.trim() || null;
    const origin = headers["origin"] || headers["referer"] || null;

    return {
        os,
        browser,
        deviceType,
        userAgent: ua || null,
        language,
        origin
    };
}

function detectOS(ua, chPlatform) {
    if (!ua) return chPlatform || null;

    // Móviles primero (iPhone/iPad llevan "like Mac OS X" y Android lleva "Linux")
    const androidMatch = ua.match(/Android\s+([\d._]+)/i);
    if (androidMatch) return `Android ${androidMatch[1]}`;

    const iosMatch = ua.match(/(?:iPhone|iPad|iPod).*?OS\s+([\d_]+)/i);
    if (iosMatch) return `iOS ${iosMatch[1].replace(/_/g, ".")}`;

    if (/Windows NT 10\.0/i.test(ua)) return "Windows 10/11";
    if (/Windows NT 6\.3/i.test(ua)) return "Windows 8.1";
    if (/Windows NT 6\.2/i.test(ua)) return "Windows 8";
    if (/Windows NT 6\.1/i.test(ua)) return "Windows 7";
    if (/Windows/i.test(ua)) return "Windows";

    const macMatch = ua.match(/Mac OS X\s+([\d_]+)/i);
    if (macMatch) return `macOS ${macMatch[1].replace(/_/g, ".")}`;
    if (/Macintosh/i.test(ua)) return "macOS";

    if (/CrOS/i.test(ua)) return "ChromeOS";
    if (/Ubuntu/i.test(ua)) return "Ubuntu Linux";
    if (/Linux/i.test(ua)) return "Linux";

    return chPlatform || null;
}

function detectBrowserOrClient(ua) {
    if (!ua) return null;

    // Clientes de API / CLI
    const apiClientMatch = ua.match(
        /^(PostmanRuntime\/[\d.]+|insomnia\/[\d.]+|Thunder Client.*|curl\/[\d.]+|axios\/[\d.]+|node-fetch.*|undici|node)/i
    );
    if (apiClientMatch) return apiClientMatch[1];

    // Navegadores (orden específico: Edge/Opera/Brave/Samsung antes que Chrome, y Chrome antes que Safari)
    const rules = [
        { name: "Edge", regex: /Edg(?:e|A|iOS)?\/([\d.]+)/ },
        { name: "Opera", regex: /(?:OPR|Opera)\/([\d.]+)/ },
        { name: "Samsung Internet", regex: /SamsungBrowser\/([\d.]+)/ },
        { name: "Firefox", regex: /(?:Firefox|FxiOS)\/([\d.]+)/ },
        { name: "Chrome", regex: /(?:Chrome|CriOS)\/([\d.]+)/ },
        { name: "Safari", regex: /Version\/([\d.]+).*Safari/ }
    ];

    for (const rule of rules) {
        const match = ua.match(rule.regex);
        if (match) return `${rule.name} ${match[1]}`;
    }

    return ua.split(" ")[0] || ua;
}

function detectDeviceType(ua, chMobile) {
    if (!ua) return "unknown";

    if (
        /^(PostmanRuntime|insomnia|Thunder Client|curl|axios|node-fetch|undici|node|python-requests|Go-http-client)/i.test(
            ua
        )
    ) {
        return "api-client";
    }

    if (/(bot|crawler|spider|slurp|headless)/i.test(ua)) {
        return "bot";
    }

    if (/(iPad|Tablet|PlayBook|Silk)|(Android(?!.*Mobile))/i.test(ua)) {
        return "tablet";
    }

    if (
        chMobile === "?1" ||
        /(Mobile|iPhone|iPod|Android.*Mobile|Windows Phone|BlackBerry|Opera Mini|IEMobile)/i.test(ua)
    ) {
        return "mobile";
    }

    return "desktop";
}

export default getClientSystemInfo;
