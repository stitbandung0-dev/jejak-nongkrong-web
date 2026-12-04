
import { Link } from 'react-router-dom'

type ArticleCardProps = {
  id: string
  category: string
  title: string
  description: string
  image: string
}

function ArticleCard({
  id,
  category,
  title,
  description,
  image,
}: ArticleCardProps) {
  return (
    <article className="article-card">
      <img
        src={image || '/images/article-placeholder.jpg'}
        alt={title}
      />

      <p className="article-category">{category}</p>

      <h3>{title}</h3>

      <p>{description}</p>

      <Link to={`/artikel/${id}`}>
        BACA CERITA ↗
      </Link>
    </article>
  )
}

export default ArticleCard
