import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  illustration?: string;
}

export function EmptyState({ icon: Icon, title, description, action, illustration }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="relative mb-6">
        {illustration ? (
          <div className="text-8xl opacity-50">{illustration}</div>
        ) : (
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center">
            <Icon className="w-12 h-12 text-muted-foreground" />
          </div>
        )}
      </div>

      <h3 className="mb-2 max-w-md">{title}</h3>
      <p className="text-sm text-muted-foreground mb-6 max-w-lg">{description}</p>

      {action && (
        <button
          onClick={action.onClick}
          className="px-6 py-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity font-medium"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
