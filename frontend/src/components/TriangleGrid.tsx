import { useRef } from 'react';

import { HotTable } from '@handsontable/react-wrapper';
import type Handsontable from 'handsontable';
import 'handsontable/dist/handsontable.full.min.css';

import type { GridCell } from '../types/models';

interface Props {
  data: GridCell[][];
  onDataChange: (data: GridCell[][]) => void;
}

export function TriangleGrid({ data, onDataChange }: Props) {
  const hotRef = useRef<{ hotInstance: Handsontable } | null>(null);

  return (
    <HotTable
      ref={hotRef}
      data={data}
      rowHeaders
      colHeaders
      contextMenu
      copyPaste
      stretchH="all"
      width="100%"
      height="360"
      licenseKey="non-commercial-and-evaluation"
      afterChange={(_, source) => {
        if (source === 'loadData') return;
        const nextData = hotRef.current?.hotInstance.getData() as GridCell[][] | undefined;
        if (nextData) onDataChange(nextData);
      }}
    />
  );
}
