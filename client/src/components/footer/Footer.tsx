import { Box, Typography } from '@mui/material';

const Footer = () => {
  return (
    <Box
      sx={(theme) => ({ textAlign: 'center', padding: theme.spacing(2), backgroundColor: theme.palette.primary.light })}
    >
      <Typography variant="body1" color="initial">
        &copy; Jiraffe. All Rights Reserved {new Date().getFullYear()}.
      </Typography>
    </Box>
  );
};

export default Footer;
