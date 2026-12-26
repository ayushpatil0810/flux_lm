import {
  Add01Icon as add01,
  AiSparklesIcon as aiSparkles,
  AlertCircleIcon as alertCircle,
  ArrowDown01Icon as arrowDown01,
  ArrowLeft01Icon as arrowLeft01,
  ArrowLeft02Icon as arrowLeft02,
  ArrowRight01Icon as arrowRight01,
  ArrowRight02Icon as arrowRight02,
  ArrowUp02Icon as arrowUp02,
  UnfoldMoreIcon as unfoldMore,
  ArrowUpRight01Icon as arrowUpRight01,
  BookOpen01Icon as bookOpen01,
  Bookmark02Icon as bookmark02,
  BrainIcon as brain,
  BubbleChatQuestionIcon as bubbleChatQuestion,
  Cancel01Icon as cancel01,
  CheckmarkCircle02Icon as checkmarkCircle02,
  ClipboardPasteIcon as clipboardPaste,
  CloudUploadIcon as cloudUpload,
  Copy01Icon as copy01,
  Delete02Icon as delete02,
  Doc01Icon as doc01,
  Edit02Icon as edit02,
  File02Icon as file02,
  Folder01Icon as folder01,
  FolderAddIcon as folderAdd,
  FolderOffIcon as folderOff,
  FolderOpenIcon as folderOpen,
  Globe02Icon as globe02,
  GridViewIcon as gridView,
  InformationCircleIcon as informationCircle,
  Layers01Icon as layers01,
  Link04Icon as link04,
  Logout01Icon as logout01,
  MailValidation01Icon as mailValidation01,
  MaximizeScreenIcon as maximizeScreen,
  MinimizeScreenIcon as minimizeScreen,
  Moon02Icon as moon02,
  MoreHorizontalIcon as moreHorizontal,
  News01Icon as news01,
  Note01Icon as note01,
  Notification03Icon as notification03,
  PanelLeftIcon as panelLeft,
  PanelLeftCloseIcon as panelLeftClose,
  PanelLeftOpenIcon as panelLeftOpen,
  PanelRightIcon as panelRight,
  Pdf01Icon as pdf01,
  PencilEdit02Icon as pencilEdit02,
  Presentation01Icon as presentation01,
  RefreshIcon as refresh,
  Search01Icon as search01,
  Settings02Icon as settings02,
  StopIcon as stop,
  Sun03Icon as sun03,
  Task01Icon as task01,
  TextSquareIcon as textSquare,
  Tick02Icon as tick02,
  ViewIcon as view,
  VolumeHighIcon as volumeHigh,
  VolumeMute01Icon as volumeMute01,
  WorkflowCircle01Icon as workflowCircle01,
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
export const AiSparklesIcon = /* @__PURE__ */ createIcon(aiSparkles);
export const AlertCircleIcon = /* @__PURE__ */ createIcon(alertCircle);
export const ArrowDown01Icon = /* @__PURE__ */ createIcon(arrowDown01);
export const ArrowLeft01Icon = /* @__PURE__ */ createIcon(arrowLeft01);
export const ArrowLeft02Icon = /* @__PURE__ */ createIcon(arrowLeft02);
export const ArrowRight01Icon = /* @__PURE__ */ createIcon(arrowRight01);
export const ArrowRight02Icon = /* @__PURE__ */ createIcon(arrowRight02);
export const ArrowUp02Icon = /* @__PURE__ */ createIcon(arrowUp02);
export const UnfoldMoreIcon = /* @__PURE__ */ createIcon(unfoldMore);
export const ArrowUpRight01Icon = /* @__PURE__ */ createIcon(arrowUpRight01);
export const BookOpen01Icon = /* @__PURE__ */ createIcon(bookOpen01);
export const Bookmark02Icon = /* @__PURE__ */ createIcon(bookmark02);
export const BrainIcon = /* @__PURE__ */ createIcon(brain);
export const BubbleChatQuestionIcon = /* @__PURE__ */ createIcon(bubbleChatQuestion);
export const Cancel01Icon = /* @__PURE__ */ createIcon(cancel01);
export const CheckmarkCircle02Icon = /* @__PURE__ */ createIcon(checkmarkCircle02);
export const ClipboardPasteIcon = /* @__PURE__ */ createIcon(clipboardPaste);
export const CloudUploadIcon = /* @__PURE__ */ createIcon(cloudUpload);
export const Copy01Icon = /* @__PURE__ */ createIcon(copy01);
export const Delete02Icon = /* @__PURE__ */ createIcon(delete02);
export const Doc01Icon = /* @__PURE__ */ createIcon(doc01);
export const Edit02Icon = /* @__PURE__ */ createIcon(edit02);
export const File02Icon = /* @__PURE__ */ createIcon(file02);
export const Folder01Icon = /* @__PURE__ */ createIcon(folder01);
export const FolderAddIcon = /* @__PURE__ */ createIcon(folderAdd);
export const FolderOffIcon = /* @__PURE__ */ createIcon(folderOff);
export const FolderOpenIcon = /* @__PURE__ */ createIcon(folderOpen);
export const Globe02Icon = /* @__PURE__ */ createIcon(globe02);
export const GridViewIcon = /* @__PURE__ */ createIcon(gridView);
export const InformationCircleIcon = /* @__PURE__ */ createIcon(informationCircle);
export const Layers01Icon = /* @__PURE__ */ createIcon(layers01);
export const Link04Icon = /* @__PURE__ */ createIcon(link04);
export const Logout01Icon = /* @__PURE__ */ createIcon(logout01);
export const MailValidation01Icon = /* @__PURE__ */ createIcon(mailValidation01);
export const MaximizeScreenIcon = /* @__PURE__ */ createIcon(maximizeScreen);
export const MinimizeScreenIcon = /* @__PURE__ */ createIcon(minimizeScreen);
export const Moon02Icon = /* @__PURE__ */ createIcon(moon02);
export const MoreHorizontalIcon = /* @__PURE__ */ createIcon(moreHorizontal);
export const News01Icon = /* @__PURE__ */ createIcon(news01);
export const Note01Icon = /* @__PURE__ */ createIcon(note01);
export const Notification03Icon = /* @__PURE__ */ createIcon(notification03);
export const PanelLeftIcon = /* @__PURE__ */ createIcon(panelLeft);
export const PanelLeftCloseIcon = /* @__PURE__ */ createIcon(panelLeftClose);
export const PanelLeftOpenIcon = /* @__PURE__ */ createIcon(panelLeftOpen);
export const PanelRightIcon = /* @__PURE__ */ createIcon(panelRight);
export const Pdf01Icon = /* @__PURE__ */ createIcon(pdf01);
export const PencilEdit02Icon = /* @__PURE__ */ createIcon(pencilEdit02);
export const Presentation01Icon = /* @__PURE__ */ createIcon(presentation01);
export const RefreshIcon = /* @__PURE__ */ createIcon(refresh);
export const Search01Icon = /* @__PURE__ */ createIcon(search01);
export const Settings02Icon = /* @__PURE__ */ createIcon(settings02);
export const StopIcon = /* @__PURE__ */ createIcon(stop);
export const Sun03Icon = /* @__PURE__ */ createIcon(sun03);
export const Task01Icon = /* @__PURE__ */ createIcon(task01);
export const TextSquareIcon = /* @__PURE__ */ createIcon(textSquare);
export const Tick02Icon = /* @__PURE__ */ createIcon(tick02);
export const ViewIcon = /* @__PURE__ */ createIcon(view);
export const VolumeHighIcon = /* @__PURE__ */ createIcon(volumeHigh);
export const VolumeMute01Icon = /* @__PURE__ */ createIcon(volumeMute01);
export const WorkflowCircle01Icon = /* @__PURE__ */ createIcon(workflowCircle01);
export const Xls01Icon = /* @__PURE__ */ createIcon(xls01);
export const YoutubeIcon = /* @__PURE__ */ createIcon(youtube);
