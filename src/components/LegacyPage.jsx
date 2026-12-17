export default function LegacyPage({
  html,
  pageName,
  children
}) {
  return <div className={`legacy-page-mount legacy-${pageName}`}>
      <div dangerouslySetInnerHTML={{
      __html: html
    }} />
      {children}
    </div>;
}
