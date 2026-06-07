import { useMediaQuery } from "@uidotdev/usehooks";
import { createContext, useContext, useMemo } from "react";

/**
 * Contains values used by component logic for purposes beyond states of single ui elements.
 * `breakpoints` functions like theme.breakpoints.up, but with a boolean return.
 */
interface Theme {
  breakpoints: {
    sm: boolean;
    md: boolean;
    lg: boolean;
  };
}

const ThemeContext = createContext({
  breakpoints: { sm: false, md: true, lg: true },
});

export const ThemeProvider = ({ children }: React.PropsWithChildren<{}>) => {
  const isAtLeastLg = useMediaQuery("(min-width: 1023px)");
  const isAtLeastMd = useMediaQuery("(min-width: 768px");
  const isAtLeastSm = useMediaQuery("(min-width: 478px");

  const theme: Theme = useMemo(
    () => ({
      breakpoints: {
        sm: isAtLeastSm,
        md: isAtLeastMd,
        lg: isAtLeastLg,
      },
    }),
    [isAtLeastMd],
  );

  return <ThemeContext value={theme}>{children}</ThemeContext>;
};

export const useTheme = (): Theme => {
  const value = useContext(ThemeContext);

  return value;
};
