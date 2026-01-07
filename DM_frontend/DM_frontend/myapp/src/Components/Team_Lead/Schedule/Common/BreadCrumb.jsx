
import React from 'react'
import { Link } from 'react-router-dom'

const Breadcrumb = ({ items }) => {
  return (
    <div className="flex justify-start p-4">
      <nav className="text-sm text-gray-300 space-x-2">
        {items.map((item, index) => (
          <React.Fragment key={index}>
            {item.path ? (
              <Link to={item.path} className="hover:underline text-white-400">
                {item.label}
              </Link>
            ) : (
              <span className="text-white">{item.label}</span>
            )}
            {index !== items.length - 1 && <span>{'/'}</span>}
          </React.Fragment>
        ))}
      </nav>
    </div>
  )
}

export default Breadcrumb
