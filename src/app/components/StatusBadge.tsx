interface StatusBadgeProps {
  status: 'exempt' | 'approaching' | 'taxable';
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const getStatusConfig = () => {
    switch (status) {
      case 'exempt':
        return {
          label: 'SMALL COMPANY',
          sublabel: '0% CIT',
          bg: '#2D6A4F',
          text: '#ffffff',
        };
      case 'approaching':
        return {
          label: 'THRESHOLD WARNING',
          sublabel: '₦45M+ Approaching',
          bg: '#FFB703',
          text: '#000000',
        };
      case 'taxable':
        return {
          label: 'MEDIUM COMPANY',
          sublabel: '4% Development Levy',
          bg: '#1B263B',
          text: '#ffffff',
        };
    }
  };

  const config = getStatusConfig();

  return (
    <div
      className="px-6 py-3 rounded-lg text-center"
      style={{ backgroundColor: config.bg, color: config.text }}
    >
      <div className="text-sm font-bold tracking-wide">{config.label}</div>
      <div className="text-xs mt-1 opacity-90 font-['JetBrains_Mono']">{config.sublabel}</div>
    </div>
  );
}
