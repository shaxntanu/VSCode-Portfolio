import SourceControl from '@/components/SourceControl/SourceControl';

const EngineeringHistoryPage = () => <SourceControl />;

export async function getStaticProps() {
  return {
    props: {
      title: 'Engineering Source Control',
      ogDescription: 'Explore real public Git commit history for engineering projects.',
    },
  };
}

export default EngineeringHistoryPage;
