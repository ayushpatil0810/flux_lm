import {
  Add01Icon as add01,
  AiChat02Icon as aiChat02,
  AiImageIcon as aiImage,
  AiSparklesIcon as aiSparkles,
  AlertCircleIcon as alertCircle,
  ArrowDown01Icon as arrowDown01,
  ArrowDown02Icon as arrowDown02,
  ArrowLeft01Icon as arrowLeft01,
  ArrowLeft02Icon as arrowLeft02,
  ArrowRight01Icon as arrowRight01,
  ArrowRight02Icon as arrowRight02,
  ArrowTurnBackwardIcon as arrowTurnBackward,
  ArrowUp02Icon as arrowUp02,
  UnfoldMoreIcon as unfoldMore,
  ArrowUpRight01Icon as arrowUpRight01,
  AsteriskIcon as asterisk,
  Attachment01Icon as attachment01,
  BankIcon as bank,
  BookOpen01Icon as bookOpen01,
  Bookmark02Icon as bookmark02,
  BrainIcon as brain,
  BubbleChatQuestionIcon as bubbleChatQuestion,
  Calendar03Icon as calendar03,
  Camera01Icon as camera01,
  Cancel01Icon as cancel01,
  CancelCircleIcon as cancelCircle,
  ChartBarLineIcon as chartBarLine,
  CheckmarkCircle02Icon as checkmarkCircle02,
  ClipboardPasteIcon as clipboardPaste,
  CloudUploadIcon as cloudUpload,
  CodeSquareIcon as codeSquare,
  CompassIcon as compass,
  Copy01Icon as copy01,
  CreditCardIcon as creditCard,
  CustomerSupportIcon as customerSupport,
  DashboardSquare01Icon as dashboardSquare01,
  Database02Icon as database02,
  Delete02Icon as delete02,
  Doc01Icon as doc01,
  DocumentCodeIcon as documentCode,
  Download02Icon as download02,
  Edit02Icon as edit02,
  File01Icon as file01,
  File02Icon as file02,
  Folder01Icon as folder01,
  FolderAddIcon as folderAdd,
  FolderLibraryIcon as folderLibrary,
  FolderOffIcon as folderOff,
  FolderOpenIcon as folderOpen,
  GitMergeIcon as gitMerge,
  GitPullRequestIcon as gitPullRequest,
  GithubIcon as github,
  Globe02Icon as globe02,
  GridViewIcon as gridView,
  Home01Icon as home01,
  Home03Icon as home03,
  Image01Icon as image01,
  Infinity01Icon as infinity01,
  InformationCircleIcon as informationCircle,
  KanbanIcon as kanban,
  Key01Icon as key01,
  Layers01Icon as layers01,
  Link01Icon as link01,
  Link04Icon as link04,
  Logout01Icon as logout01,
  Mail01Icon as mail01,
  MailValidation01Icon as mailValidation01,
  MasterCardIcon as masterCard,
  MaximizeScreenIcon as maximizeScreen,
  Megaphone01Icon as megaphone01,
  Message01Icon as message01,
  Mic01Icon as mic01,
  MinimizeScreenIcon as minimizeScreen,
  Moon02Icon as moon02,
  MoreHorizontalIcon as moreHorizontal,
  MoreVerticalIcon as moreVertical,
  News01Icon as news01,
  Note01Icon as note01,
  Notification03Icon as notification03,
  PackageIcon as packageGlyph,
  PaintBoardIcon as paintBoard,
  PanelLeftIcon as panelLeft,
  PanelLeftCloseIcon as panelLeftClose,
  PanelLeftOpenIcon as panelLeftOpen,
  PanelRightIcon as panelRight,
  Pdf01Icon as pdf01,
  PencilEdit02Icon as pencilEdit02,
  Plug01Icon as plug01,
  Presentation01Icon as presentation01,
  RefreshIcon as refresh,
  Robot01Icon as robot01,
  RotateClockwiseIcon as rotateClockwise,
  SchoolIcon as school,
  Search01Icon as search01,
  Settings02Icon as settings02,
  ShapesIcon as shapes,
  Shield01Icon as shield01,
  ShieldUserIcon as shieldUser,
  SlidersHorizontalIcon as slidersHorizontal,
  SmileIcon as smile,
  SquareLock02Icon as squareLock02,
  StopIcon as stop,
  Store01Icon as store01,
  Structure03Icon as structure03,
  Sun03Icon as sun03,
  Task01Icon as task01,
  TextSquareIcon as textSquare,
  Tick02Icon as tick02,
  ToolsIcon as tools,
  TranslateIcon as translate,
  Upload02Icon as upload02,
  UserCircleIcon as userCircle,
  UserGroupIcon as userGroup,
  ViewIcon as view,
  ViewOffIcon as viewOff,
  VolumeHighIcon as volumeHigh,
  VolumeMute01Icon as volumeMute01,
  WorkflowCircle01Icon as workflowCircle01,
  WorkflowSquare01Icon as workflowSquare01,
  Xls01Icon as xls01,
  YoutubeIcon as youtube,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import type { SVGProps } from "react";

// BoardUI slots expect a component reference. Keep SVG props and the existing 1em default.
function createIcon(icon: IconSvgElement) {
  return function Icon({ strokeWidth, ...props }: SVGProps<SVGSVGElement>) {
    return (
      <HugeiconsIcon
        icon={icon}
        size="1em"
        aria-hidden
        {...props}
        strokeWidth={strokeWidth === undefined ? undefined : Number(strokeWidth)}
      />
    );
  };
}

export const Add01Icon = /* @__PURE__ */ createIcon(add01);
export const AiChat02Icon = /* @__PURE__ */ createIcon(aiChat02);
export const AiImageIcon = /* @__PURE__ */ createIcon(aiImage);
export const AiSparklesIcon = /* @__PURE__ */ createIcon(aiSparkles);
export const AlertCircleIcon = /* @__PURE__ */ createIcon(alertCircle);
export const ArrowDown01Icon = /* @__PURE__ */ createIcon(arrowDown01);
export const ArrowDown02Icon = /* @__PURE__ */ createIcon(arrowDown02);
export const ArrowLeft01Icon = /* @__PURE__ */ createIcon(arrowLeft01);
export const ArrowLeft02Icon = /* @__PURE__ */ createIcon(arrowLeft02);
export const ArrowRight01Icon = /* @__PURE__ */ createIcon(arrowRight01);
export const ArrowRight02Icon = /* @__PURE__ */ createIcon(arrowRight02);
export const ArrowTurnBackwardIcon = /* @__PURE__ */ createIcon(arrowTurnBackward);
export const ArrowUp02Icon = /* @__PURE__ */ createIcon(arrowUp02);
export const UnfoldMoreIcon = /* @__PURE__ */ createIcon(unfoldMore);
export const ArrowUpRight01Icon = /* @__PURE__ */ createIcon(arrowUpRight01);
export const AsteriskIcon = /* @__PURE__ */ createIcon(asterisk);
export const Attachment01Icon = /* @__PURE__ */ createIcon(attachment01);
export const BankIcon = /* @__PURE__ */ createIcon(bank);
export const BookOpen01Icon = /* @__PURE__ */ createIcon(bookOpen01);
export const Bookmark02Icon = /* @__PURE__ */ createIcon(bookmark02);
export const BrainIcon = /* @__PURE__ */ createIcon(brain);
export const BubbleChatQuestionIcon = /* @__PURE__ */ createIcon(bubbleChatQuestion);
export const Calendar03Icon = /* @__PURE__ */ createIcon(calendar03);
export const Camera01Icon = /* @__PURE__ */ createIcon(camera01);
export const Cancel01Icon = /* @__PURE__ */ createIcon(cancel01);
export const CancelCircleIcon = /* @__PURE__ */ createIcon(cancelCircle);
export const ChartBarLineIcon = /* @__PURE__ */ createIcon(chartBarLine);
export const CheckmarkCircle02Icon = /* @__PURE__ */ createIcon(checkmarkCircle02);
export const ClipboardPasteIcon = /* @__PURE__ */ createIcon(clipboardPaste);
export const CloudUploadIcon = /* @__PURE__ */ createIcon(cloudUpload);
export const CodeSquareIcon = /* @__PURE__ */ createIcon(codeSquare);
export const CompassIcon = /* @__PURE__ */ createIcon(compass);
export const Copy01Icon = /* @__PURE__ */ createIcon(copy01);
export const CreditCardIcon = /* @__PURE__ */ createIcon(creditCard);
export const CustomerSupportIcon = /* @__PURE__ */ createIcon(customerSupport);
export const DashboardSquare01Icon = /* @__PURE__ */ createIcon(dashboardSquare01);
export const Database02Icon = /* @__PURE__ */ createIcon(database02);
export const Delete02Icon = /* @__PURE__ */ createIcon(delete02);
export const Doc01Icon = /* @__PURE__ */ createIcon(doc01);
export const DocumentCodeIcon = /* @__PURE__ */ createIcon(documentCode);
export const Download02Icon = /* @__PURE__ */ createIcon(download02);
export const Edit02Icon = /* @__PURE__ */ createIcon(edit02);
export const File01Icon = /* @__PURE__ */ createIcon(file01);
export const File02Icon = /* @__PURE__ */ createIcon(file02);
export const Folder01Icon = /* @__PURE__ */ createIcon(folder01);
export const FolderAddIcon = /* @__PURE__ */ createIcon(folderAdd);
export const FolderLibraryIcon = /* @__PURE__ */ createIcon(folderLibrary);
export const FolderOffIcon = /* @__PURE__ */ createIcon(folderOff);
export const FolderOpenIcon = /* @__PURE__ */ createIcon(folderOpen);
export const GitMergeIcon = /* @__PURE__ */ createIcon(gitMerge);
export const GitPullRequestIcon = /* @__PURE__ */ createIcon(gitPullRequest);
export const GithubIcon = /* @__PURE__ */ createIcon(github);
export const Globe02Icon = /* @__PURE__ */ createIcon(globe02);
export const GridViewIcon = /* @__PURE__ */ createIcon(gridView);
export const Home01Icon = /* @__PURE__ */ createIcon(home01);
export const Home03Icon = /* @__PURE__ */ createIcon(home03);
export const Image01Icon = /* @__PURE__ */ createIcon(image01);
export const Infinity01Icon = /* @__PURE__ */ createIcon(infinity01);
export const InformationCircleIcon = /* @__PURE__ */ createIcon(informationCircle);
export const KanbanIcon = /* @__PURE__ */ createIcon(kanban);
export const Key01Icon = /* @__PURE__ */ createIcon(key01);
export const Layers01Icon = /* @__PURE__ */ createIcon(layers01);
export const Link01Icon = /* @__PURE__ */ createIcon(link01);
export const Link04Icon = /* @__PURE__ */ createIcon(link04);
export const Logout01Icon = /* @__PURE__ */ createIcon(logout01);
export const Mail01Icon = /* @__PURE__ */ createIcon(mail01);
export const MailValidation01Icon = /* @__PURE__ */ createIcon(mailValidation01);
export const MasterCardIcon = /* @__PURE__ */ createIcon(masterCard);
export const MaximizeScreenIcon = /* @__PURE__ */ createIcon(maximizeScreen);
export const Megaphone01Icon = /* @__PURE__ */ createIcon(megaphone01);
export const Message01Icon = /* @__PURE__ */ createIcon(message01);
export const Mic01Icon = /* @__PURE__ */ createIcon(mic01);
export const MinimizeScreenIcon = /* @__PURE__ */ createIcon(minimizeScreen);
export const Moon02Icon = /* @__PURE__ */ createIcon(moon02);
export const MoreHorizontalIcon = /* @__PURE__ */ createIcon(moreHorizontal);
export const MoreVerticalIcon = /* @__PURE__ */ createIcon(moreVertical);
export const News01Icon = /* @__PURE__ */ createIcon(news01);
export const Note01Icon = /* @__PURE__ */ createIcon(note01);
export const Notification03Icon = /* @__PURE__ */ createIcon(notification03);
export const PackageIcon = /* @__PURE__ */ createIcon(packageGlyph);
export const PaintBoardIcon = /* @__PURE__ */ createIcon(paintBoard);
export const PanelLeftIcon = /* @__PURE__ */ createIcon(panelLeft);
export const PanelLeftCloseIcon = /* @__PURE__ */ createIcon(panelLeftClose);
export const PanelLeftOpenIcon = /* @__PURE__ */ createIcon(panelLeftOpen);
export const PanelRightIcon = /* @__PURE__ */ createIcon(panelRight);
export const Pdf01Icon = /* @__PURE__ */ createIcon(pdf01);
export const PencilEdit02Icon = /* @__PURE__ */ createIcon(pencilEdit02);
export const Plug01Icon = /* @__PURE__ */ createIcon(plug01);
export const Presentation01Icon = /* @__PURE__ */ createIcon(presentation01);
export const RefreshIcon = /* @__PURE__ */ createIcon(refresh);
export const Robot01Icon = /* @__PURE__ */ createIcon(robot01);
export const RotateClockwiseIcon = /* @__PURE__ */ createIcon(rotateClockwise);
export const SchoolIcon = /* @__PURE__ */ createIcon(school);
export const Search01Icon = /* @__PURE__ */ createIcon(search01);
export const Settings02Icon = /* @__PURE__ */ createIcon(settings02);
export const ShapesIcon = /* @__PURE__ */ createIcon(shapes);
export const Shield01Icon = /* @__PURE__ */ createIcon(shield01);
export const ShieldUserIcon = /* @__PURE__ */ createIcon(shieldUser);
export const SlidersHorizontalIcon = /* @__PURE__ */ createIcon(slidersHorizontal);
export const SmileIcon = /* @__PURE__ */ createIcon(smile);
export const SquareLock02Icon = /* @__PURE__ */ createIcon(squareLock02);
export const StopIcon = /* @__PURE__ */ createIcon(stop);
export const Store01Icon = /* @__PURE__ */ createIcon(store01);
export const Structure03Icon = /* @__PURE__ */ createIcon(structure03);
export const Sun03Icon = /* @__PURE__ */ createIcon(sun03);
export const Task01Icon = /* @__PURE__ */ createIcon(task01);
export const TextSquareIcon = /* @__PURE__ */ createIcon(textSquare);
export const Tick02Icon = /* @__PURE__ */ createIcon(tick02);
export const ToolsIcon = /* @__PURE__ */ createIcon(tools);
export const TranslateIcon = /* @__PURE__ */ createIcon(translate);
export const Upload02Icon = /* @__PURE__ */ createIcon(upload02);
export const UserCircleIcon = /* @__PURE__ */ createIcon(userCircle);
export const UserGroupIcon = /* @__PURE__ */ createIcon(userGroup);
export const ViewIcon = /* @__PURE__ */ createIcon(view);
export const ViewOffIcon = /* @__PURE__ */ createIcon(viewOff);
export const VolumeHighIcon = /* @__PURE__ */ createIcon(volumeHigh);
export const VolumeMute01Icon = /* @__PURE__ */ createIcon(volumeMute01);
export const WorkflowCircle01Icon = /* @__PURE__ */ createIcon(workflowCircle01);
export const WorkflowSquare01Icon = /* @__PURE__ */ createIcon(workflowSquare01);
export const Xls01Icon = /* @__PURE__ */ createIcon(xls01);
export const YoutubeIcon = /* @__PURE__ */ createIcon(youtube);
