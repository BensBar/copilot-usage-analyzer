import { Button } from '@/components/ui/button';
import { Sun, Moon } from '@phosphor-icons/react';
import { useState, useEffect } from 'react';

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setIsDark(!isDark)}
      className="h-8 w-8"
    >
      {isDark ? (
        <Sun className="w-4 h-4" weight="duotone" />
      ) : (
        <Moon className="w-4 h-4" weight="duotone" />
      )}
    </Button>
  );
}
