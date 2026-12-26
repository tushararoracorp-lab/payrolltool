import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import UpdatesStyles from '../../../components/updates/UpdatesStyles';
import Seo from '../../../components/updates/Seo';
import StatePage from '../../../components/updates/StatePage';
import { getStatePage, listStatePaths } from '../../../lib/updates/pageData';
import { isIndexable } from '../../../lib/updates/flags';
import { stateTitle, stateDescription, isDormantRow } from '../../../lib/updates/seo';

export async function getStaticPaths() {
  if (process.env.VERCEL_ENV === 'preview') return { paths: [], fallback: 'blocking' };
  const paths = (await listStatePaths()).map((p) => ({ params: p }));
  return { paths, fallback: 'blocking' };
}

export async function getStaticProps({ params }) {
  const page = await getStatePage(params.topic, params.state);
  if (!page) return { notFound: true, revalidate: 3600 };
  const dormant = isDormantRow(page.row);
  return { props: { ...page, indexable: isIndexable() && !dormant, dormant }, revalidate: 86400 };
}

export default function StateRoute(props) {
  const { topic, state, indexable, row } = props;
  const path = '/updates/' + topic.slug + '/' + state.slug;
  return (
    <>
      <Seo title={stateTitle(topic.key, state.name, row)} description={stateDescription(topic.key, state.name, row)}
        path={path} indexable={indexable}
        crumbs={[{ name: 'Updates', path: '/updates' }, { name: topic.label, path: '/updates/' + topic.slug }, { name: state.name, path }]} />
      <Header />
      <StatePage {...props} />
      <Footer />
      <UpdatesStyles />
    </>
  );
}
