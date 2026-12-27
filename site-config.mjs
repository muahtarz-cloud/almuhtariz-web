import {installerURL,releasePagePath} from './release-info.mjs';
export const origin = 'https://muhtariz.pro';
export const legacyHost = 'almuhtariz-web.muahtarz.workers.dev';
export const installer = installerURL;
// Pause only public installer delivery until the official launch is complete.
export const downloadsEnabled = true;
export const downloadNotice = 'لم يكتمل الإطلاق الرسمي بعد. ما زلنا نعمل على تجهيز النسخة النهائية من المحترز Pro، وسيُتاح التنزيل بعد اكتمال الإطلاق.';
export const publicPaths = new Set(['/', '/accounting', '/einvoice', '/zatca', '/pos', '/inventory', '/ai-accountant', '/pricing', '/wholesale-retail', '/small-business', '/windows-accounting', '/shop-accounting', '/local-accounting', '/sales-purchases', '/almuhtariz-pro', releasePagePath, '/download', '/sitemap.xml']);
