import React, {useEffect, useMemo, useState} from 'react';
import BrowserOnly from '@docusaurus/BrowserOnly';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Translate from '@docusaurus/Translate';
import clsx from 'clsx';

import styles from './styles.module.css';

type Spec = {paths: Record<string, unknown>; [key: string]: unknown};

const VERSIONS = ['all', 'v1', 'v2', 'v3'] as const;
type Version = (typeof VERSIONS)[number];

function filterByVersion(spec: Spec, version: Version): Spec {
  if (version === 'all') return spec;
  const prefix = `/valorant/${version}/`;
  const paths = Object.fromEntries(Object.entries(spec.paths).filter(([path]) => path.startsWith(prefix)));
  return {...spec, paths};
}

function Reference() {
  const specUrl = useBaseUrl('/openapi.json');
  const [spec, setSpec] = useState<Spec | null>(null);
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState<Version>('all');
  const [SwaggerUI, setSwaggerUI] = useState<React.ComponentType<Record<string, unknown>> | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      import('swagger-ui-react'),
      import('swagger-ui-react/swagger-ui.css'),
      fetch(specUrl).then((response) => {
        if (!response.ok) throw new Error(`Spec request failed (${response.status})`);
        return response.json() as Promise<Spec>;
      }),
    ])
      .then(([module, , json]) => {
        if (cancelled) return;
        setSwaggerUI(() => module.default as React.ComponentType<Record<string, unknown>>);
        setSpec(json);
      })
      .catch((error) => {
        console.error('[api-reference] failed to load the OpenAPI spec', error);
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [specUrl]);

  const filtered = useMemo(() => (spec ? filterByVersion(spec, version) : null), [spec, version]);

  if (failed) {
    return (
      <p>
        <Translate id="apiReference.error">The API reference could not be loaded. Reload the page to try again.</Translate>
      </p>
    );
  }

  if (!filtered || !SwaggerUI) {
    return (
      <p>
        <Translate id="apiReference.loading">Loading the API reference...</Translate>
      </p>
    );
  }

  return (
    <div className={styles.reference}>
      <div className={styles.versions} role="group" aria-label="API version">
        {VERSIONS.map((value) => (
          <button
            key={value}
            type="button"
            className={clsx(styles.version, value === version && styles.versionActive)}
            aria-pressed={value === version}
            onClick={() => setVersion(value)}>
            {value === 'all' ? (
              <Translate id="apiReference.allVersions">All versions</Translate>
            ) : (
              value.toUpperCase()
            )}
          </button>
        ))}
      </div>
      <SwaggerUI
        key={version}
        spec={filtered}
        docExpansion="none"
        defaultModelsExpandDepth={-1}
        defaultModelExpandDepth={4}
        displayRequestDuration
        filter
        persistAuthorization
        tryItOutEnabled
        operationsSorter="alpha"
        tagsSorter="alpha"
      />
    </div>
  );
}

export default function ApiReference(): React.JSX.Element {
  return <BrowserOnly>{() => <Reference />}</BrowserOnly>;
}
