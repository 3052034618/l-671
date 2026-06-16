import { ReactNode, TdHTMLAttributes, ThHTMLAttributes, HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface TableProps {
  children: ReactNode;
  className?: string;
}

export default function Table({ children, className }: TableProps) {
  return (
    <div className={cn('overflow-x-auto', className)}>
      <table className="w-full text-sm text-left">{children}</table>
    </div>
  );
}

Table.Head = function TableHead({ children, className }: TableProps) {
  return (
    <thead className={cn('text-xs text-gray-500 uppercase bg-gray-50', className)}>
      {children}
    </thead>
  );
};

Table.Body = function TableBody({ children, className }: TableProps) {
  return <tbody className={cn('divide-y divide-gray-100', className)}>{children}</tbody>;
};

interface RowProps extends HTMLAttributes<HTMLTableRowElement> {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

Table.Row = function TableRow({ children, className, hover = true, ...props }: RowProps) {
  return (
    <tr className={cn(hover && 'hover:bg-gray-50 transition-colors', className)} {...props}>
      {children}
    </tr>
  );
};

interface CellProps extends TdHTMLAttributes<HTMLTableCellElement> {
  children?: ReactNode;
  className?: string;
  header?: boolean;
}

Table.Cell = function TableCell({ children, className, header = false, ...props }: CellProps) {
  if (header) {
    const thProps = props as ThHTMLAttributes<HTMLTableCellElement>;
    return (
      <th className={cn('px-4 py-3 font-medium whitespace-nowrap', className)} {...thProps}>
        {children}
      </th>
    );
  }
  return (
    <td className={cn('px-4 py-3 whitespace-nowrap text-gray-700', className)} {...props}>
      {children}
    </td>
  );
};
