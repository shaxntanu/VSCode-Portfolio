use strict;
use warnings;

use File::Spec;
use File::Temp qw(tempdir);
use FindBin;
use Getopt::Long qw(GetOptions);
use File::Copy qw(move);
use Encode qw(encode);
use Win32 ();

my $replace = 0;
GetOptions("replace" => \$replace) or die "Usage: perl render_pdf.pl [--replace] [input.html] [output.pdf]\n";

my $input_arg = shift @ARGV // File::Spec->catfile($FindBin::Bin, "system-view.html");
my $output_arg = shift @ARGV // File::Spec->catfile($FindBin::Bin, "system-view.pdf");
die "Unexpected arguments.\n" if @ARGV;

sub native_path {
  my ($path) = @_;
  if ($path =~ m{\A/([A-Za-z])/(.*)\z}) {
    $path = uc($1) . ':/' . $2;
  }
  return Win32::GetFullPathName($path);
}

my $input = native_path($input_arg) // die "Input HTML does not exist: $input_arg\n";
my $output = native_path($output_arg);
die "Input must be an HTML file.\n" unless $input =~ /\.html?\z/i;
die "Refusing to replace existing output without --replace: $output\n" if -e $output && !$replace;
die "Input HTML does not exist: $input\n" unless -f $input;

my $edge_root = $ENV{'ProgramFiles(x86)'} // 'C:\\Program Files (x86)';
my $edge = File::Spec->catfile($edge_root, 'Microsoft', 'Edge', 'Application', 'msedge.exe');
if (!-f $edge) {
  my $program_root = $ENV{ProgramFiles} // 'C:\\Program Files';
  $edge = File::Spec->catfile($program_root, 'Google', 'Chrome', 'Application', 'chrome.exe');
}
die "Microsoft Edge or Google Chrome was not found.\n" unless -f $edge;

my ($output_dir) = $output =~ m{\A(.*)[\\/][^\\/]+\z};
my ($output_name) = $output =~ m{([^\\/]+)\z};
die "Could not determine output directory.\n" unless defined($output_dir) && length($output_dir);
my $profile_dir = $output_dir;
$profile_dir =~ s{\\}{/}g;
my $profile = tempdir('portfolio-pdf-profile-XXXXXX', DIR => $profile_dir, CLEANUP => 1);
$profile = native_path($profile);
my $temporary = "$output_dir\\.$output_name.$$.tmp.pdf";
my $file_path = $input;
$file_path =~ s{\\}{/}g;
my $file_url = encode('UTF-8', 'file:///' . $file_path);
$file_url =~ s{([^A-Za-z0-9\-._~/:])}{sprintf('%%%02X', ord($1))}ge;

my @command = (
  $edge,
  '--headless=new',
  '--disable-gpu',
  '--no-pdf-header-footer',
  "--user-data-dir=$profile",
  "--print-to-pdf=$temporary",
  $file_url,
);
my $status = system @command;
die "Browser PDF export failed (exit status $status).\n" if $status != 0;

open my $pdf, '<:raw', $temporary or die "Could not open generated PDF: $!\n";
read $pdf, my $header, 5;
close $pdf;
die "Browser did not produce a valid PDF.\n" unless defined($header) && $header eq '%PDF-';

if (-e $output) {
  my $backup = $output . ".bak.$$.pdf";
  rename($output, $backup) or die "Could not preserve previous PDF: $!\n";
  if (!move($temporary, $output)) {
    my $error = $!;
    rename($backup, $output);
    die "Could not move rendered PDF into place: $error\n";
  }
  unlink $backup or warn "Rendered PDF, but could not remove backup $backup: $!\n";
} else {
  move($temporary, $output) or die "Could not move rendered PDF into place: $!\n";
}
print "Rendered vector PDF: $output\n";
