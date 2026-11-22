import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import UpdatesStyles from '../../../components/updates/UpdatesStyles';
import Seo from '../../../components/updates/Seo';
import StatePage, { stateCopy } from '../../../components/updates/StatePage';
import { getStatePage, listStatePaths } from '../../../lib/updates/pageData';
import { isIndexable } from '../../../lib/updates/flags';
import { stateTitle } from '../../../lib/updates/seo';

// Every state that has data gets a page at build time. A state added later (after an approval) is built the first time it is requested.
export async function getStaticPaths() {
  // Preview deployments build these pages on first visit instead of reading the database for all of them at build time.
  if (process.env.VERCEL_ENV === 'preview') return { paths: [], fallback: 'blocking' };
  const paths = (await listStatePaths()).map((p) => ({ params: p }));
  return { paths, fallback: 'blocking' };
}

export async function getStaticProps({ params }) {
  const page = await getStatePage(params.topic, params.state);
  if (!page) return { notFound: true, revalidate: 3600 };
  return { props: { ...page, indexable: isIndexable() }, revalidate: 86400 };
}

export default function StateRoute(props) {
  const { topic, state, indexable } = props;
  const copy = stateCopy(topic.key, state.name);
  const path = '/updates/' + topic.slug + '/' + state.slug;
  return (
    <>
      {/* title: capped to fit Bing's 70 characters; description: unchanged */}
      <Seo title={stateTitle(topic.key, state.name)} description={copy.desc} path={path} indexable={indexable}
        crumbs={[{ name: 'Updates', path: '/updates' }, { name: topic.label, path: '/updates/' + topic.slug }, { name: state.name, path }]} />
      <Header />
      <StatePage {...props} />
      <Footer />
      <UpdatesStyles />
    </>
  );
}
