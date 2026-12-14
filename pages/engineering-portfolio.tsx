import EngineeringPortfolioViewer from '@/components/EngineeringPortfolioViewer';

const EngineeringPortfolioPage = () => <EngineeringPortfolioViewer />;

export async function getStaticProps() {
  return {
    props: {
      title: 'Engineering Portfolio',
      ogDescription: 'The print-ready Engineering Portfolio Main Edition PDF.',
    },
  };
}

export default EngineeringPortfolioPage;
