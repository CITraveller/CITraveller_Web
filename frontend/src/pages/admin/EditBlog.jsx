import { useParams } from "react-router-dom";
import BlogComposer from "../../components/admin/BlogComposer";

export default function EditBlog() {
  const { id } = useParams();
  return <BlogComposer blogId={id} />;
}
