import NextDocument, { Html, Head, Main, NextScript } from 'next/document';
import Script from 'next/script';

class PortfolioDocument extends NextDocument<{ locale?: string }> {
  static async getInitialProps(context: Parameters<typeof NextDocument.getInitialProps>[0]) {
    const initialProps = await NextDocument.getInitialProps(context);
    return { ...initialProps, locale: context.locale ?? 'en' };
  }

  render() {
    const currentDate = new Date();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const buildDate = `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;

    return (
      <Html lang={this.props.locale ?? 'en'}>
        <Head>
          <link rel="manifest" href="/manifest.json" />
          <meta name="theme-color" content="#e6b450" />
          <meta name="mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
          <meta name="apple-mobile-web-app-title" content="Shantanu" />
          <meta name="build-date" content={buildDate} />
          <link rel="apple-touch-icon" href="/logos/vscode_icon.svg" />
          <link
            href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Karla:wght@300;400;500&family=Space+Mono:wght@400;700&display=swap"
            rel="stylesheet"
          />
        </Head>
        <body>
          <Script
            id="theme-script"
            strategy="beforeInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                (function() {
                  const theme = localStorage.getItem('theme') || 'ayu-dark';
                  document.documentElement.setAttribute('data-theme', theme);
                  if (!localStorage.getItem('theme')) {
                    localStorage.setItem('theme', 'ayu-dark');
                  }
                })();
              `,
            }}
          />
          <Script
            id="lite-mode-script"
            strategy="beforeInteractive"
            dangerouslySetInnerHTML={{
              __html: `(function() {
                const savedLiteMode = localStorage.getItem('liteMode');
                const isLiteMode = savedLiteMode === null ? true : savedLiteMode === 'true';
                if (isLiteMode) {
                  document.documentElement.setAttribute('data-lite-mode', 'true');
                }
              })();`,
            }}
          />
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

export default PortfolioDocument;
