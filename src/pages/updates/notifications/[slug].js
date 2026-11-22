import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import UpdatesStyles from '../../../components/updates/UpdatesStyles';
import Seo from '../../../components/updates/Seo';
import NotificationPage from '../../../components/updates/NotificationPage';
import { getNotification, listNotificationPaths, successorPath } from '../../../lib/updates/pageData';
import { isIndexable } from '../../../lib/updates/flags';
import { notificationTitle, notificationDescription } from '../../../lib/updates/seo';

// Every notification gets a page. One added later (after an approval) is built the first time it is opened.
export async function getStaticPaths() {
  // Preview deployments build these pages on first visit instead of reading the database for all of them at build time.
  if (process.env.VERCEL_ENV === 'preview') return { paths: [], fallback: 'blocking' };
  return { paths: (await listNotificationPaths()).map((p) => ({ params: p })), fallback: 'blocking' };
}

export async function getStaticProps({ params }) {
  const page = await getNotification(params.slug);
  if (!page) {
    // a notice that was replaced or removed: its old address goes to the replacement, or to the state page
    const to = await successorPath(params.slug);
    if (to) return { redirect: { destination: to, permanent: true }, revalidate: 86400 };
    return { notFound: true, revalidate: 3600 };
  }
  // an old or hand-typed address that still carries the right id goes to the canonical one
  if (page.canonical !== params.slug) return { redirect: { destination: '/updates/notifications/' + page.canonical, permanent: true } };
  return { props: { ...page, indexable: isIndexable() }, revalidate: 86400 };
}

const clip = (s, n) => (String(s).length > n ? String(s).slice(0, n - 1).trimEnd() + '\u2026' : String(s));

export default function NotificationRoute(props) {
  const { n, canonical, indexable } = props;
  const path = '/updates/notifications/' + canonical;
  return (
    <>
      <Seo title={notificationTitle(n)} description={notificationDescription(n)} path={path} indexable={indexable}
        crumbs={[{ name: 'Updates', path: '/updates' }, { name: 'Notifications', path: '/updates' }, { name: clip(n.title, 60), path }]} />
      <Header />
      <NotificationPage {...props} />
      <Footer />
      <UpdatesStyles />
    </>
  );
}
